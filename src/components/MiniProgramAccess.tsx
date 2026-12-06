import { Container } from "@/components/Container";

export function MiniProgramAccess({
  qrSrc = "/assets/qrcode.png",
  qrAlt = "萱草日签小程序码",
  description = "手机打开微信，在「搜一搜」输入「萱草日签」，选择同名小程序。也可以用微信扫描小程序码。",
}: {
  qrSrc?: string;
  qrAlt?: string;
  description?: string;
}) {
  return (
    <section id="cta" aria-labelledby="mini-program-heading" className="scroll-mt-20 py-12 md:py-section">
      <Container>
        <div className="mx-auto grid max-w-5xl items-center gap-8 rounded-xl border border-sand bg-surface-container p-6 shadow-brand-sm sm:grid-cols-[1fr_auto] md:gap-12 md:p-12">
          <div>
            <h2 id="mini-program-heading" className="text-title-1 font-semibold">
              <span className="inline-block">在微信里使用</span><span className="inline-block">萱草日签</span>
            </h2>
            <p className="mt-4 max-w-md text-body-lg text-content-secondary">
              {description}
            </p>
          </div>
          {/* 小程序码沿用原图，保留扫码清晰度。 */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrSrc}
            alt={qrAlt}
            width={176}
            height={176}
            loading="lazy"
            className="rounded-lg border border-sand bg-sand-wash p-2"
          />
        </div>
      </Container>
    </section>
  );
}
