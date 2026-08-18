import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader, Panel } from "@/components/admin/ui-kit";
import { Field, FormGrid } from "@/components/admin/form-kit";
import { generalSettings } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/settings/general")({
  head: () => ({
    meta: [{ title: "Cài đặt chung — Wolf Calie Admin" }],
  }),
  component: GeneralSettingsPage,
});

function GeneralSettingsPage() {
  const [form, setForm] = useState(generalSettings);

  const handleSubmit = () => {
    if (!form.storeName.trim()) return toast.error("Tên cửa hàng không được để trống.");
    
    // Simulate saving to DB
    toast.success("Đã lưu cài đặt chung thành công");
  };

  return (
    <div className="mx-auto max-w-4xl pb-10">
      <PageHeader
        title="Cài đặt chung"
        description="Cấu hình thông tin cơ bản xuất hiện trên website mua sắm."
        actions={
          <Button onClick={handleSubmit}>
            <Check className="size-4" /> Lưu cài đặt
          </Button>
        }
      />

      <div className="space-y-6">
        <Panel title="Thông tin cửa hàng">
          <div className="space-y-4">
            <FormGrid>
              <Field label="Tên cửa hàng" required htmlFor="s-name">
                <Input
                  id="s-name"
                  value={form.storeName}
                  onChange={(e) => setForm((f) => ({ ...f, storeName: e.target.value }))}
                />
              </Field>
              <Field label="Khẩu hiệu (Slogan)" htmlFor="s-slogan">
                <Input
                  id="s-slogan"
                  value={form.slogan}
                  onChange={(e) => setForm((f) => ({ ...f, slogan: e.target.value }))}
                />
              </Field>
            </FormGrid>

            <FormGrid>
              <Field label="Đường dẫn Logo" required htmlFor="s-logo" hint="Kích thước đề xuất: 200x50px">
                <Input
                  id="s-logo"
                  value={form.logoUrl}
                  onChange={(e) => setForm((f) => ({ ...f, logoUrl: e.target.value }))}
                />
              </Field>
              <Field label="Đường dẫn Favicon" required htmlFor="s-favicon" hint="Kích thước đề xuất: 32x32px">
                <Input
                  id="s-favicon"
                  value={form.faviconUrl}
                  onChange={(e) => setForm((f) => ({ ...f, faviconUrl: e.target.value }))}
                />
              </Field>
            </FormGrid>
          </div>
        </Panel>

        <Panel title="Thông tin liên hệ">
          <div className="space-y-4">
            <FormGrid>
              <Field label="Email CSKH" required htmlFor="s-email">
                <Input
                  id="s-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                />
              </Field>
              <Field label="Số điện thoại (Hotline)" required htmlFor="s-phone">
                <Input
                  id="s-phone"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                />
              </Field>
            </FormGrid>

            <Field label="Địa chỉ cửa hàng" htmlFor="s-address">
              <Textarea
                id="s-address"
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                rows={2}
              />
            </Field>
          </div>
        </Panel>

        <Panel title="Mạng xã hội">
          <div className="space-y-4">
            <Field label="Facebook" htmlFor="s-fb">
              <Input
                id="s-fb"
                value={form.facebookUrl}
                onChange={(e) => setForm((f) => ({ ...f, facebookUrl: e.target.value }))}
                placeholder="https://facebook.com/..."
              />
            </Field>
            <Field label="Instagram" htmlFor="s-ig">
              <Input
                id="s-ig"
                value={form.instagramUrl}
                onChange={(e) => setForm((f) => ({ ...f, instagramUrl: e.target.value }))}
                placeholder="https://instagram.com/..."
              />
            </Field>
            <Field label="Tiktok" htmlFor="s-tt">
              <Input
                id="s-tt"
                value={form.tiktokUrl}
                onChange={(e) => setForm((f) => ({ ...f, tiktokUrl: e.target.value }))}
                placeholder="https://tiktok.com/@..."
              />
            </Field>
          </div>
        </Panel>
      </div>
    </div>
  );
}
