"use client"

import { useActionState } from "react"
import Input from "@modules/common/components/input"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { signup } from "@lib/data/customer"
import { markJustRegisteredEmail } from "@lib/util/voucher-wallet"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Register = ({ setCurrentView }: Props) => {
  const [message, formAction] = useActionState(signup, null)

  return (
    <div
      className="max-w-sm flex flex-col items-center"
      data-testid="register-page"
    >
      <h1 className="text-large-semi uppercase mb-6">
        ĐĂNG KÝ TÀI KHOẢN
      </h1>
      <p className="text-center text-base-regular text-ui-fg-base mb-4">
        Tạo hồ sơ thành viên để có trải nghiệm mua sắm tốt hơn.
      </p>
      {message?.state === "verification_required" && (
        <div
          className="w-full mb-4 text-center text-base-regular text-ui-fg-base bg-ui-bg-subtle border border-ui-border-base rounded-rounded p-4"
          data-testid="register-verification-message"
        >
          Chúng tôi đã gửi liên kết xác minh tới{" "}
          <strong>{message.email}</strong>. Vui lòng kiểm tra hộp thư để xác
          minh email, sau đó đăng nhập.
        </div>
      )}
      <form
        className="w-full flex flex-col"
        action={formAction}
        onSubmit={(e) => {
          const formData = new FormData(e.currentTarget)
          const emailVal = String(formData.get("email") || "").trim()
          if (emailVal) {
            markJustRegisteredEmail(emailVal)
          }
        }}
      >
        <div className="flex flex-col w-full gap-y-2">
          <Input
            label="Tên"
            name="first_name"
            required
            autoComplete="given-name"
            data-testid="first-name-input"
          />
          <Input
            label="Họ"
            name="last_name"
            required
            autoComplete="family-name"
            data-testid="last-name-input"
          />
          <Input
            label="Email"
            name="email"
            required
            type="email"
            autoComplete="email"
            data-testid="email-input"
          />
          <Input
            label="Số điện thoại"
            name="phone"
            type="tel"
            autoComplete="tel"
            data-testid="phone-input"
          />
          <Input
            label="Mật khẩu"
            name="password"
            required
            type="password"
            autoComplete="new-password"
            data-testid="password-input"
          />
        </div>
        <ErrorMessage
          error={message?.state === "error" ? message.error : null}
          data-testid="register-error"
        />
        <span className="text-center text-ui-fg-base text-small-regular mt-6">
          Khi tạo tài khoản, bạn đồng ý với{" "}
          <LocalizedClientLink
            href="/content/privacy-policy"
            className="underline"
          >
            Chính sách bảo mật
          </LocalizedClientLink>{" "}
          và{" "}
          <LocalizedClientLink
            href="/content/terms-of-use"
            className="underline"
          >
            Điều khoản sử dụng
          </LocalizedClientLink>{" "}
          của Noel House.
        </span>
        <SubmitButton className="w-full mt-6" data-testid="register-button">
          Đăng ký
        </SubmitButton>
      </form>
      <span className="text-center text-ui-fg-base text-small-regular mt-6">
        Đã có tài khoản?{" "}
        <button
          onClick={() => setCurrentView(LOGIN_VIEW.SIGN_IN)}
          className="underline"
        >
          Đăng nhập
        </button>
        .
      </span>
    </div>
  )
}

export default Register