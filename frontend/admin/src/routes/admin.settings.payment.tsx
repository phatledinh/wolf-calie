import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader, Panel } from "@/components/admin/ui-kit";
import { Field, FormGrid } from "@/components/admin/form-kit";
import { paymentSettings } from "@/lib/mock-data";

export const Route = createFileRoute("/admin/settings/payment")({
  head: () => ({
    meta: [{ title: "Cài đặt Thanh toán — Wolf Calie Admin" }],
  }),
  component: PaymentSettingsPage,
});

function PaymentSettingsPage() {
  const [form, setForm] = useState(paymentSettings);

  const handleSubmit = () => {
    // Simulate saving to DB
    toast.success("Đã lưu cấu hình thanh toán thành công");
  };

  return (
    <div className="mx-auto max-w-4xl pb-10">
      <PageHeader
        title="Phương thức Thanh toán"
        description="Cấu hình cổng thanh toán trực tuyến và trả tiền mặt."
        actions={
          <Button onClick={handleSubmit}>
            <Check className="size-4" /> Lưu cài đặt
          </Button>
        }
      />

      <div className="space-y-6">
        {/* COD */}
        <Panel title="Thanh toán khi nhận hàng (COD)" className={!form.cod.enabled ? "opacity-60 grayscale-[50%] transition-all" : "transition-all"}>
          <div className="space-y-4">
            <Field label="Kích hoạt phương thức này">
              <div className="flex h-9 items-center">
                <Switch
                  checked={form.cod.enabled}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, cod: { ...f.cod, enabled: v } }))}
                />
              </div>
            </Field>

            <Field label="Hướng dẫn hiển thị" htmlFor="cod-ins">
              <Textarea
                id="cod-ins"
                disabled={!form.cod.enabled}
                value={form.cod.instruction}
                onChange={(e) => setForm((f) => ({ ...f, cod: { ...f.cod, instruction: e.target.value } }))}
                rows={2}
              />
            </Field>
          </div>
        </Panel>

        {/* Bank Transfer */}
        <Panel title="Chuyển khoản ngân hàng" className={!form.bankTransfer.enabled ? "opacity-60 grayscale-[50%] transition-all" : "transition-all"}>
          <div className="space-y-4">
            <Field label="Kích hoạt phương thức này">
              <div className="flex h-9 items-center">
                <Switch
                  checked={form.bankTransfer.enabled}
                  onCheckedChange={(v) => setForm((f) => ({ ...f, bankTransfer: { ...f.bankTransfer, enabled: v } }))}
                />
              </div>
            </Field>

            <FormGrid>
              <Field label="Tên Ngân hàng" required htmlFor="b-name">
                <Input
                  id="b-name"
                  disabled={!form.bankTransfer.enabled}
                  value={form.bankTransfer.bankName}
                  onChange={(e) => setForm((f) => ({ ...f, bankTransfer: { ...f.bankTransfer, bankName: e.target.value } }))}
                  placeholder="VD: Vietcombank, Techcombank"
                />
              </Field>
              <Field label="Số tài khoản" required htmlFor="b-acc">
                <Input
                  id="b-acc"
                  disabled={!form.bankTransfer.enabled}
                  value={form.bankTransfer.accountNumber}
                  onChange={(e) => setForm((f) => ({ ...f, bankTransfer: { ...f.bankTransfer, accountNumber: e.target.value } }))}
                />
              </Field>
            </FormGrid>
            <Field label="Tên người thụ hưởng" required htmlFor="b-owner">
              <Input
                id="b-owner"
                disabled={!form.bankTransfer.enabled}
                value={form.bankTransfer.accountName}
                onChange={(e) => setForm((f) => ({ ...f, bankTransfer: { ...f.bankTransfer, accountName: e.target.value } }))}
                className="uppercase"
              />
            </Field>
          </div>
        </Panel>

        {/* VNPay */}
        <Panel title="Cổng thanh toán VNPay" className={!form.vnpay.enabled ? "opacity-60 grayscale-[50%] transition-all" : "transition-all"}>
          <div className="space-y-4">
            <div className="flex gap-6">
              <Field label="Kích hoạt VNPAY">
                <div className="flex h-9 items-center">
                  <Switch
                    checked={form.vnpay.enabled}
                    onCheckedChange={(v) => setForm((f) => ({ ...f, vnpay: { ...f.vnpay, enabled: v } }))}
                  />
                </div>
              </Field>
              <Field label="Chế độ Sandbox (Thử nghiệm)">
                <div className="flex h-9 items-center">
                  <Switch
                    checked={form.vnpay.sandboxMode}
                    disabled={!form.vnpay.enabled}
                    onCheckedChange={(v) => setForm((f) => ({ ...f, vnpay: { ...f.vnpay, sandboxMode: v } }))}
                  />
                </div>
              </Field>
            </div>

            <FormGrid>
              <Field label="Merchant ID" required htmlFor="v-mid">
                <Input
                  id="v-mid"
                  disabled={!form.vnpay.enabled}
                  value={form.vnpay.merchantId}
                  onChange={(e) => setForm((f) => ({ ...f, vnpay: { ...f.vnpay, merchantId: e.target.value } }))}
                />
              </Field>
              <Field label="Secret Key" required htmlFor="v-sec">
                <Input
                  id="v-sec"
                  type="password"
                  disabled={!form.vnpay.enabled}
                  value={form.vnpay.secretKey}
                  onChange={(e) => setForm((f) => ({ ...f, vnpay: { ...f.vnpay, secretKey: e.target.value } }))}
                />
              </Field>
            </FormGrid>
          </div>
        </Panel>

        {/* MoMo */}
        <Panel title="Ví điện tử MoMo" className={!form.momo.enabled ? "opacity-60 grayscale-[50%] transition-all" : "transition-all"}>
          <div className="space-y-4">
            <div className="flex gap-6">
              <Field label="Kích hoạt MoMo">
                <div className="flex h-9 items-center">
                  <Switch
                    checked={form.momo.enabled}
                    onCheckedChange={(v) => setForm((f) => ({ ...f, momo: { ...f.momo, enabled: v } }))}
                  />
                </div>
              </Field>
              <Field label="Chế độ Sandbox (Thử nghiệm)">
                <div className="flex h-9 items-center">
                  <Switch
                    checked={form.momo.sandboxMode}
                    disabled={!form.momo.enabled}
                    onCheckedChange={(v) => setForm((f) => ({ ...f, momo: { ...f.momo, sandboxMode: v } }))}
                  />
                </div>
              </Field>
            </div>

            <Field label="Partner Code" required htmlFor="m-pat">
              <Input
                id="m-pat"
                disabled={!form.momo.enabled}
                value={form.momo.partnerCode}
                onChange={(e) => setForm((f) => ({ ...f, momo: { ...f.momo, partnerCode: e.target.value } }))}
              />
            </Field>

            <FormGrid>
              <Field label="Access Key" required htmlFor="m-acc">
                <Input
                  id="m-acc"
                  type="password"
                  disabled={!form.momo.enabled}
                  value={form.momo.accessKey}
                  onChange={(e) => setForm((f) => ({ ...f, momo: { ...f.momo, accessKey: e.target.value } }))}
                />
              </Field>
              <Field label="Secret Key" required htmlFor="m-sec">
                <Input
                  id="m-sec"
                  type="password"
                  disabled={!form.momo.enabled}
                  value={form.momo.secretKey}
                  onChange={(e) => setForm((f) => ({ ...f, momo: { ...f.momo, secretKey: e.target.value } }))}
                />
              </Field>
            </FormGrid>
          </div>
        </Panel>

      </div>
    </div>
  );
}
