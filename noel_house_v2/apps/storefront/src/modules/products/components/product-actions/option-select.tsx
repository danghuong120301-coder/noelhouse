import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"
import React from "react"

type OptionSelectProps = {
  option: HttpTypes.StoreProductOption
  current: string | undefined
  updateOption: (title: string, value: string) => void
  title: string
  name: string
  disabled: boolean
  "data-testid"?: string
}

const OptionSelect: React.FC<OptionSelectProps> = ({
  option,
  current,
  updateOption,
  title,
  name,
  "data-testid": dataTestId,
  disabled,
}) => {
  const filteredOptions = (option.values ?? []).map((v) => v.value)

  // Kiểm tra xem option này có phải là Màu sắc hay không (dựa theo tiêu đề tiếng Việt hoặc tiếng Anh)
  const isColorOption = title.toLowerCase().includes("màu") || title.toLowerCase().includes("color")

  return (
    <fieldset className="flex flex-col gap-y-3" disabled={disabled}>
      <legend className="text-sm mb-3">Chọn {title}</legend>
      <div
        className={clx("flex gap-2", {
          // Nếu là Màu sắc: Xếp thành cột dọc, full width
          "flex-col w-full": isColorOption,
          // Nếu là Kích thước / khác: Giữ nguyên dàn hàng ngang
          "flex-wrap justify-between": !isColorOption,
        })}
        data-testid={dataTestId}
      >
        {filteredOptions.map((v) => {
          const id = `${name}-${v}`.replace(/[^A-Za-z0-9_-]/g, "-")
          return (
            <div key={v} className={clx({ "w-full": isColorOption, "flex-1": !isColorOption })}>
              <input
                type="radio"
                id={id}
                name={name}
                value={v}
                checked={v === current}
                onChange={() => updateOption(option.id, v)}
                className="peer sr-only"
              />
              <label
                htmlFor={id}
                className={clx(
                  "flex items-center justify-center cursor-pointer border-ui-border-base bg-ui-bg-subtle border text-small-regular h-10 rounded-rounded p-2 peer-focus-visible:ring-2 peer-focus-visible:ring-offset-1 peer-disabled:cursor-not-allowed",
                  {
                    "w-full": isColorOption,
                    // Viền đen, chọn thì nền xanh thông + chữ kem
                    "!border-[#111111] !bg-[#0F2E24] text-[#EFE9DC]":
                      v === current,
                    "hover:shadow-elevation-card-rest transition-shadow ease-in-out duration-150":
                      v !== current,
                  }
                )}
                data-testid="option-button"
              >
                {v}
              </label>
            </div>
          )
        })}
      </div>
    </fieldset>
  )
}

export default OptionSelect