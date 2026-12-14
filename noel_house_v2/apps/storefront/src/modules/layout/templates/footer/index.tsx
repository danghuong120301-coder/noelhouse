import BackToTopButton from "@modules/layout/components/back-to-top"
import { listCategories } from "@lib/data/categories";
import { listCollections } from "@lib/data/collections";
import { clx } from "@modules/common/components/ui";
import LocalizedClientLink from "@modules/common/components/localized-client-link";
import MedusaCTA from "@modules/layout/components/medusa-cta";
import NewsletterForm from "@modules/layout/components/newsletter-form";

// Dùng chung cho các link trong footer: vàng, sáng lên khi hover
const footerLink =
  "text-base text-[#DFBA73]/85 transition-colors hover:text-white";

// Tiêu đề từng cột
const columnTitle =
  "text-sm md:text-base font-semibold uppercase tracking-[0.12em] text-[#DFBA73]";

export default async function Footer() {
  const [{ collections }, productCategories] = await Promise.all([
    listCollections({ fields: "id,handle,title" }),
    listCategories({
      fields:
        "id,name,handle,parent_category_id,category_children.id,category_children.name,category_children.handle",
    }),
  ]);

  // Số cột thực tế đang render: Liên hệ + Customer service + Opening hours
  // (+ Categories, + Collections nếu store có dữ liệu). Phải khớp đúng số cột
  // này, nếu khai báo thừa cột thì grid sẽ để lại một ô trống bên phải.
  const hasCategories = Boolean(productCategories && productCategories.length > 0);
  const hasCollections = Boolean(collections && collections.length > 0);
  const columnCount = 3 + (hasCategories ? 1 : 0) + (hasCollections ? 1 : 0);

  // `xl:w-fit` để cụm cột co đúng theo nội dung rồi được justify-between đẩy
  // sát mép phải (w-full sẽ kéo giãn các cột và tạo khoảng trống cuối hàng).
  const columnLayout =
    columnCount >= 5
      ? "sm:grid-cols-3 lg:grid-cols-4 xl:w-fit xl:grid-cols-5"
      : columnCount === 4
        ? "sm:grid-cols-2 lg:grid-cols-4 xl:w-fit"
        : "sm:grid-cols-3 lg:grid-cols-3 xl:w-fit";

  return (
    <footer className="border-t border-[#5C061C] w-full bg-[#5C061C] text-[#DFBA73]">
      {/* Footer không giới hạn bề rộng: nội dung trải hết chiều ngang cửa sổ
          nên cụm cột bên phải luôn bám sát mép phải, không còn khoảng trống
          lớn bên phải trên màn hình rộng. */}
      <div className="mx-auto flex w-full max-w-none flex-col px-6 md:px-10 lg:px-12">
        <div className="flex flex-col gap-y-12 gap-x-16 py-16 md:py-24 lg:flex-row lg:items-start lg:justify-between">
          {/* Logo Noel House + ô đăng ký nhận ưu đãi */}
          <div className="w-full lg:max-w-md">
            <LocalizedClientLink
              href="/"
              data-testid="footer-store-link"
              className="inline-flex items-center transition-opacity hover:opacity-90"
            >
              <span
                className="font-black text-3xl sm:text-4xl text-[#FFD166] tracking-wider uppercase drop-shadow-[2.5px_2.5px_0px_rgba(0,0,0,1)] [-webkit-text-stroke:1.8px_black]"
                style={{ fontFamily: "'Titan One', 'Fredoka', cursive, sans-serif" }}
              >
                NOELHOUSE
              </span>
            </LocalizedClientLink>

            <h3 className="mt-8 text-lg md:text-xl font-bold uppercase tracking-[0.1em] text-[#DFBA73]">
              Nhận ưu đãi sớm nhất
            </h3>
            <p className="mt-3 text-base font-light leading-relaxed text-[#DFBA73]/75">
              Đăng ký email để nhận thông tin bộ sưu tập mới và mã giảm giá dành
              riêng cho bạn.
            </p>

            <NewsletterForm />
          </div>

          {/* Các cột thông tin */}
          <div
            className={clx(
              "grid w-full grid-cols-2 gap-8 text-base lg:w-auto",
              columnLayout
            )}
          >
            {productCategories && productCategories?.length > 0 && (
              <div className="flex flex-col gap-y-3">
                <span className={columnTitle}>Categories</span>
                <ul
                  className="grid grid-cols-1 gap-2"
                  data-testid="footer-categories"
                >
                  {productCategories?.slice(0, 6).map((c) => {
                    if (c.parent_category_id) {
                      return;
                    }

                    const children =
                      c.category_children?.map((child) => ({
                        name: child.name,
                        handle: child.handle,
                        id: child.id,
                      })) || null;

                    return (
                      <li className="flex flex-col gap-2" key={c.id}>
                        <LocalizedClientLink
                          className={clx(
                            footerLink,
                            children && "font-semibold"
                          )}
                          href={`/categories/${c.handle}`}
                          data-testid="category-link"
                        >
                          {c.name}
                        </LocalizedClientLink>
                        {children && (
                          <ul className="grid grid-cols-1 ml-3 gap-2">
                            {children &&
                              children.map((child) => (
                                <li key={child.id}>
                                  <LocalizedClientLink
                                    className={footerLink}
                                    href={`/categories/${child.handle}`}
                                    data-testid="category-link"
                                  >
                                    {child.name}
                                  </LocalizedClientLink>
                                </li>
                              ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* Cột thông tin liên hệ */}
            <div className="flex flex-col gap-y-3">
              <span className={columnTitle}>Contact</span>
              <ul className="grid grid-cols-1 gap-y-2">
                <li className="text-base text-[#DFBA73]/85">
                  Địa chỉ: District 10, TP.HCM
                </li>
                <li>
                  <a href="tel:123456789" className={footerLink}>
                    Số điện thoại: 028 99 99 
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.facebook.com/noelhouse"
                    target="_blank"
                    rel="noreferrer"
                    className={footerLink}
                  >
                    Facebook
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.instagram.com/noelhouse"
                    target="_blank"
                    rel="noreferrer"
                    className={footerLink}
                  >
                    Instagram
                  </a>
                </li>
              </ul>
            </div>

            {collections && collections.length > 0 && (
              <div className="flex flex-col gap-y-3">
                <span className={columnTitle}>Collections</span>
                <ul
                  className={clx("grid grid-cols-1 gap-2", {
                    "grid-cols-2": (collections?.length || 0) > 3,
                  })}
                >
                  {collections?.slice(0, 6).map((c) => (
                    <li key={c.id}>
                      <LocalizedClientLink
                        className={footerLink}
                        href={`/collections/${c.handle}`}
                      >
                        {c.title}
                      </LocalizedClientLink>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-col gap-y-3">
              <span className={columnTitle}>Customer service</span>
              <ul className="grid grid-cols-1 gap-y-2">
                <li>
                  <LocalizedClientLink className={footerLink} href="/shipping">
                    Chính sách vận chuyển
                  </LocalizedClientLink>
                </li>
                <li>
                  <LocalizedClientLink className={footerLink} href="/returns">
                    Chính sách đổi trả
                  </LocalizedClientLink>
                </li>
                <li>
                  <LocalizedClientLink className={footerLink} href="/terms">
                    Điều khoản dịch vụ
                  </LocalizedClientLink>
                </li>
                <li>
                  <LocalizedClientLink className={footerLink} href="/privacy">
                    Chính sách bảo mật
                  </LocalizedClientLink>
                </li>
                <li>
                  <LocalizedClientLink className={footerLink} href="/contact">
                    Liên hệ
                  </LocalizedClientLink>
                </li>
                <li>
                  <LocalizedClientLink className={footerLink} href="/search">
                    Tìm kiếm sản phẩm
                  </LocalizedClientLink>
                </li>
              </ul>
            </div>

            {/* Cột giờ mở cửa */}
            <div className="flex flex-col gap-y-3">
              <span className={columnTitle}>Opening hours</span>
              <ul className="grid grid-cols-1 gap-y-2">
                <li className="text-base text-[#DFBA73]/85">
                  Monday - Sunday
                </li>
                <li className="text-base text-[#DFBA73]/85">
                  10am - 10pm
                </li>
              </ul>
            </div>

          </div>
        </div>

        <div className="flex w-full mb-12 flex-col items-start justify-between gap-4 border-t border-[#DFBA73]/15 pt-6 sm:flex-row sm:items-center">
          <p className="text-sm text-[#DFBA73]/70">
            © {new Date().getFullYear()} NoelHouse. Sản phẩm là đồ án môn học, không mang tính chất thương mại.
          </p>
          <MedusaCTA />
          <BackToTopButton />
        </div>
      </div>
    </footer>
  );
}
