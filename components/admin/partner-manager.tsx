"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { PartnerCategory, PartnerRecord } from "@/lib/partners";

type PartnerDraft = Omit<PartnerRecord, "id" | "position">;
const blankDraft: PartnerDraft = {
  category: "dining",
  name: "",
  description: "",
  location: "",
  image_url: null,
  website_url: null,
  is_active: true,
};

export function PartnerManager() {
  const client = useMemo(() => createSupabaseBrowserClient(), []);
  const [records, setRecords] = useState<PartnerRecord[]>([]);
  const [drafts, setDrafts] = useState<Record<string, PartnerRecord>>({});
  const [newDraft, setNewDraft] = useState<PartnerDraft>(blankDraft);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!client) return;
    let active = true;
    void (async () => {
      const { data, error } = await client
        .from("local_partners")
        .select(
          "id, category, name, description, location, image_url, website_url, is_active, position",
        )
        .order("position", { ascending: true });
      if (!active) return;
      if (error) {
        setMessage(`Tidak dapat memuat mitra. ${error.message}`);
        return;
      }
      const loaded = (data ?? []) as PartnerRecord[];
      setRecords(loaded);
      setDrafts(
        Object.fromEntries(loaded.map((record) => [record.id, { ...record }])),
      );
    })();
    return () => {
      active = false;
    };
  }, [client]);

  async function saveDraft(id: string) {
    if (!client) return;
    const draft = drafts[id];
    if (!draft?.name.trim()) {
      setMessage("Nama mitra wajib diisi.");
      return;
    }
    setSaving(true);
    const { error } = await client
      .from("local_partners")
      .update({
        category: draft.category,
        name: draft.name.trim(),
        description: draft.description.trim(),
        location: draft.location.trim(),
        image_url: draft.image_url?.trim() || null,
        website_url: draft.website_url?.trim() || null,
        is_active: draft.is_active,
      })
      .eq("id", id);
    setSaving(false);
    if (error) {
      setMessage(`Mitra belum tersimpan. ${error.message}`);
      return;
    }
    const saved = { ...draft, name: draft.name.trim() };
    setRecords((current) =>
      current.map((record) => (record.id === id ? saved : record)),
    );
    setMessage(`Mitra “${saved.name}” berhasil diperbarui.`);
  }

  async function addPartner(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client || !newDraft.name.trim()) return;
    setSaving(true);
    const { data, error } = await client
      .from("local_partners")
      .insert({
        ...newDraft,
        name: newDraft.name.trim(),
        description: newDraft.description.trim(),
        location: newDraft.location.trim(),
        image_url: newDraft.image_url?.trim() || null,
        website_url: newDraft.website_url?.trim() || null,
        position: records.length
          ? Math.max(...records.map((record) => record.position)) + 1
          : 1,
      })
      .select(
        "id, category, name, description, location, image_url, website_url, is_active, position",
      )
      .single();
    setSaving(false);
    if (error || !data) {
      setMessage(
        `Mitra belum ditambahkan. ${error?.message ?? "Data tidak diterima."}`,
      );
      return;
    }
    const added = data as PartnerRecord;
    setRecords((current) => [...current, added]);
    setDrafts((current) => ({ ...current, [added.id]: { ...added } }));
    setNewDraft(blankDraft);
    setMessage(`Mitra “${added.name}” berhasil ditambahkan.`);
  }

  async function deletePartner(record: PartnerRecord) {
    if (!client) return;
    if (!window.confirm(`Hapus mitra “${record.name}”?`)) return;
    const { error } = await client
      .from("local_partners")
      .delete()
      .eq("id", record.id);
    if (error) {
      setMessage(`Mitra belum dihapus. ${error.message}`);
      return;
    }
    setRecords((current) => current.filter((item) => item.id !== record.id));
    setDrafts((current) => {
      const next = { ...current };
      delete next[record.id];
      return next;
    });
    setMessage(`Mitra “${record.name}” berhasil dihapus.`);
  }

  function updateDraft(
    id: string,
    key: keyof PartnerRecord,
    value: string | boolean,
  ) {
    setDrafts((current) => ({
      ...current,
      [id]: { ...current[id], [key]: value },
    }));
  }

  function fields(
    value: PartnerDraft | PartnerRecord,
    update: (key: keyof PartnerDraft, value: string | boolean) => void,
    prefix: string,
  ) {
    return (
      <>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor={`${prefix}-category`}>Kategori</Label>
            <select
              id={`${prefix}-category`}
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              value={value.category}
              onChange={(event) =>
                update("category", event.target.value as PartnerCategory)
              }
            >
              <option value="dining">Tempat Makan</option>
              <option value="stay">Penginapan</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor={`${prefix}-name`}>Nama mitra</Label>
            <Input
              id={`${prefix}-name`}
              value={value.name}
              onChange={(event) => update("name", event.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`${prefix}-location`}>Lokasi</Label>
            <Input
              id={`${prefix}-location`}
              value={value.location}
              onChange={(event) => update("location", event.target.value)}
              placeholder="Contoh: Banyuwangi"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`${prefix}-website`}>Tautan website / Maps</Label>
            <Input
              id={`${prefix}-website`}
              type="url"
              value={value.website_url ?? ""}
              onChange={(event) => update("website_url", event.target.value)}
              placeholder="https://…"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${prefix}-description`}>Deskripsi</Label>
          <Textarea
            id={`${prefix}-description`}
            value={value.description}
            onChange={(event) => update("description", event.target.value)}
            rows={2}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${prefix}-image`}>URL foto (opsional)</Label>
          <Input
            id={`${prefix}-image`}
            type="url"
            value={value.image_url ?? ""}
            onChange={(event) => update("image_url", event.target.value)}
            placeholder="https://…"
          />
        </div>
      </>
    );
  }

  return (
    <section className="space-y-5">
      <header>
        <h2 className="text-xl font-semibold">
          Kelola Mitra Tempat Makan &amp; Penginapan
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Tambah, perbarui, tampilkan, atau hapus daftar mitra di halaman
          partner.
        </p>
      </header>
      {message ? (
        <p
          role="status"
          className="rounded-lg border bg-background px-4 py-3 text-sm"
        >
          {message}
        </p>
      ) : null}
      <Card>
        <CardHeader>
          <CardTitle>Tambah mitra</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={addPartner}>
            {fields(
              newDraft,
              (key, value) =>
                setNewDraft((current) => ({ ...current, [key]: value })),
              "new-partner",
            )}
            <Button type="submit" disabled={saving}>
              <Plus className="mr-2 h-4 w-4" />
              Tambah mitra
            </Button>
          </form>
        </CardContent>
      </Card>
      {records.length ? (
        records.map((record) => {
          const draft = drafts[record.id];
          if (!draft) return null;
          return (
            <Card key={record.id}>
              <CardHeader className="flex-row items-center justify-between gap-4">
                <CardTitle className="text-lg">{record.name}</CardTitle>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={() => void deletePartner(record)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Hapus
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {fields(
                    draft,
                    (key, value) => updateDraft(record.id, key, value),
                    record.id,
                  )}
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={draft.is_active}
                      onChange={(event) =>
                        updateDraft(
                          record.id,
                          "is_active",
                          event.target.checked,
                        )
                      }
                    />
                    Tampilkan di halaman partner
                  </label>
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      onClick={() => void saveDraft(record.id)}
                      disabled={saving}
                    >
                      <Save className="mr-2 h-4 w-4" />
                      Simpan mitra
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })
      ) : (
        <Card>
          <CardContent className="py-6 text-sm text-muted-foreground">
            Belum ada mitra. Tambahkan Tempat Makan atau Penginapan melalui
            formulir di atas.
          </CardContent>
        </Card>
      )}
    </section>
  );
}
