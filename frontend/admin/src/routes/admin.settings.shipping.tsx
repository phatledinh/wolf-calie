import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { PageHeader, Panel } from "@/components/admin/ui-kit";
import { Field, FormGrid } from "@/components/admin/form-kit";
import { shippingSettings } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/settings/shipping")({
  head: () => ({
    meta: [{ title: "Cài đặt Vận chuyển — Wolf Calie Admin" }],
  }),
  component: ShippingSettingsPage,
});

function ShippingSettingsPage() {
  const [form, setForm] = useState(shippingSettings);

  const handleSubmit = () => {
    // Simulate saving to DB
    toast.success("Đã lưu cấu hình vận chuyển thành công");
  };

  return (
    <div className="mx-auto max-w-4xl pb-10">
      <PageHeader
        title="Vận chuyển & Giao hàng"
        description="Quản lý các phương thức vận chuyển và mức phí áp dụng cho khách hàng."
        actions={
          <Button onClick={handleSubmit}>
            <Check className="size-4" /> Lưu cài đặt
          </Button>
        }
      />

      <div className="space-y-6">
        <Panel title="Giao hàng tiêu chuẩn (Standard)" className={!form.standard.enabled ? "opacity-60 grayscale-[50%] transition-all" : "transition-all"}>
          <div className="space-y-4">
            <Field label="Kích hoạt phương thức này">
              <div className="flex h-9 items-center">
                <Switch
                  checked={form.standard.enabled}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, standard: { ...f.standard, enabled: v } }))}
                />
              </div>
            </Field>

            <FormGrid>
              <Field label="Phí vận chuyển mặc định (VNĐ)" required htmlFor="s-fee">
                <Input
                  id="s-fee"
                  type="number"
                  disabled={!form.standard.enabled}
                  value={form.standard.fee}
                  onChange={(e) => setForm((f) => ({ ...f, standard: { ...f.standard, fee: Number(e.target.value) } }))}
                />
              </Field>
              <Field label="Miễn phí cho đơn hàng từ (VNĐ)" required htmlFor="s-free">
                <Input
                  id="s-free"
                  type="number"
                  disabled={!form.standard.enabled}
                  value={form.standard.freeShippingThreshold}
                  onChange={(e) => setForm((f) => ({ ...f, standard: { ...f.standard, freeShippingThreshold: Number(e.target.value) } }))}
                  hint="Nhập 0 nếu không áp dụng."
                />
              </Field>
            </FormGrid>
          </div>
        </Panel>

        <Panel title="Giao hàng hoả tốc (Express)" className={!form.express.enabled ? "opacity-60 grayscale-[50%] transition-all" : "transition-all"}>
          <div className="space-y-4">
            <Field label="Kích hoạt phương thức này">
              <div className="flex h-9 items-center">
                <Switch
                  checked={form.express.enabled}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, express: { ...f.express, enabled: v } }))}
                />
              </div>
            </Field>

            <FormGrid>
              <Field label="Phí vận chuyển mặc định (VNĐ)" required htmlFor="e-fee">
                <Input
                  id="e-fee"
                  type="number"
                  disabled={!form.express.enabled}
                  value={form.express.fee}
                  onChange={(e) => setForm((f) => ({ ...f, express: { ...f.express, fee: Number(e.target.value) } }))}
                />
              </Field>
              <Field label="Ghi chú hiển thị" htmlFor="e-note">
                <Input
                  id="e-note"
                  disabled={!form.express.enabled}
                  value={form.express.note}
                  onChange={(e) => setForm((f) => ({ ...f, express: { ...f.express, note: e.target.value } }))}
                  placeholder="VD: Chỉ áp dụng nội thành TP.HCM"
                />
              </Field>
            </FormGrid>
          </div>
        </Panel>
      </div>
    </div>
  );
}
