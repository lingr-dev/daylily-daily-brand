import Link from "next/link";
import {
  LegalCallout,
  LegalDocument,
  LegalSection,
  type LegalTocItem,
} from "@/components/LegalDocument";
import { legalMeta, privacyPageMeta, termsPageMeta } from "@/lib/legal";
import { medicationTimelineTool, toolsIndex } from "@/lib/product-pages";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  data: {
    meta_title: privacyPageMeta.seoTitle,
    meta_description: privacyPageMeta.description,
  },
  path: privacyPageMeta.path,
});

const toc: readonly LegalTocItem[] = [
  { id: "overview", label: "一、总则与双端口径说明" },
  { id: "collection", label: "二、我们处理哪些信息" },
  { id: "storage", label: "三、信息的存储与保存期限" },
  { id: "usage", label: "四、信息的使用规则" },
  { id: "sharing", label: "五、信息的对外提供与公开披露" },
  { id: "rights", label: "六、你的权利与账户注销" },
  { id: "minors", label: "七、未成年人保护" },
  { id: "contact", label: "八、政策更新与联系我们" },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      title={privacyPageMeta.title}
      subtitle="如实说明萱草日签官方网站与微信小程序如何处理你的个人信息，以及你查阅、更正、删除与注销账号的方式。"
      updatedAt={privacyPageMeta.updatedAt}
      scope={`官方网站（${legalMeta.siteDomain}）及「${legalMeta.miniprogramName}」微信小程序`}
      toc={toc}
      companion={{
        href: termsPageMeta.path,
        label: termsPageMeta.title,
        description:
          "想了解服务范围、非医疗免责边界、家庭照护代管责任以及个人主体服务变更规则，可一并查阅《用户协议》。",
      }}
    >
      <LegalSection id="overview" title="一、总则与双端口径说明">
        <p>
          本隐私政策由「{legalMeta.miniprogramName}」微信小程序及 {legalMeta.brandName} 官方网站（
          {legalMeta.siteDomain}）开发者（个人主体，以下简称「开发者」）制定，用于说明在你使用官方网站或微信小程序时，开发者如何处理与保护你的个人信息。
        </p>
        <LegalCallout title="与微信小程序后台《隐私保护指引》的关系">
          <p>
            本页面中微信小程序部分的个人信息收集范围、用途、保存期限、对外提供规则、未成年人保护及联系方式，与开发者在微信公众平台配置并审核生效的《
            {legalMeta.miniprogramName} 小程序隐私保护指引》（更新日期：{legalMeta.updatedAt}）保持一致。
          </p>
          <p>
            在微信客户端内，你也可以随时打开小程序，进入「我的 → 设置 → 隐私政策」查阅由微信平台托管的实时版本，或进入「我的 → 设置 → 个人信息授权管理」管理微信系统授权。
          </p>
        </LegalCallout>
      </LegalSection>

      <LegalSection id="collection" title="二、我们处理哪些信息">
        <p>根据法律规定，开发者仅处理实现对应产品功能所必要的信息。官方网站与微信小程序所涉及的信息处理分开说明如下：</p>

        <h3 className="mt-2 text-h2 font-semibold text-content-primary">
          1. 微信小程序端（「{legalMeta.miniprogramName}」）
        </h3>
        <ul className="grid list-disc gap-2.5 pl-5">
          <li>
            <strong className="font-semibold text-content-primary">微信昵称、头像</strong>
            ：开发者将在获取你的明示同意后收集你的微信昵称、头像，用途为「在家庭组中展示家人友好名称」。
          </li>
          <li>
            <strong className="font-semibold text-content-primary">操作日志</strong>
            ：开发者收集你的操作日志，用途为「每日打卡记录汇总统计」。
          </li>
          <li>
            <strong className="font-semibold text-content-primary">你主动录入的手帐与照护记录</strong>
            ：你在使用小程序过程中主动填写的用药与补剂计划、服药确认或跳过记录、临时用药记录以及家庭组/手帐成员关系，仅用于为你本人及获你明确授权的家庭成员提供健康手帐展示、历史回看与照护交接服务，并严格按照每本手帐及家庭组的隐私设置控制可见范围。
          </li>
        </ul>

        <h3 className="mt-2 text-h2 font-semibold text-content-primary">
          2. 官方网站端（{legalMeta.siteDomain}）
        </h3>
        <ul className="grid list-disc gap-2.5 pl-5">
          <li>
            <strong className="font-semibold text-content-primary">不提供官网注册登录</strong>
            ：当前官方网站为纯静态展示与免登录工具站，不要求你注册官网账号，也不通过官网表单收集手机号、身份证号或个人账号信息。
          </li>
          <li>
            <strong className="font-semibold text-content-primary">免费打印与浏览器本地整理工具</strong>
            ：官网
            <Link
              href={toolsIndex.path}
              className="mx-1 font-medium text-brand-deep underline underline-offset-4"
            >
              免费打印工具
            </Link>
            （服药记录表、家庭照护交接表、复诊准备清单、用药安排时间轴）均仅在你的浏览器本地页面内处理输入或勾选状态，不会上传至开发者服务器。其中涉及填写个人用药阶段信息的
            <Link
              href={medicationTimelineTool.path}
              className="mx-1 font-medium text-brand-deep underline underline-offset-4"
            >
              用药安排时间轴
            </Link>
            已做第三方统计脚本隔离，页面不会加载任何第三方统计代码。
          </li>
          <li>
            <strong className="font-semibold text-content-primary">公开页面访问统计</strong>
            ：除上述隔离工具页外，官网公开介绍与内容阅读页面接入了百度统计（hm.baidu.com），用于统计页面访问量与改进公开内容。该统计仅记录公开网页浏览事件，不读取你在小程序中的任何手帐数据，也不在隔离工具页运行。
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="storage" title="三、信息的存储与保存期限">
        <p>
          开发者承诺，除法律法规另有规定外，开发者对你个人信息的保存期限应当为实现处理目的所必要的最短时间。
        </p>
        <p>
          在官方网站端，你在免费打印与本地整理工具中输入或勾选的内容仅暂存于当前浏览器页面内存中，刷新或关闭页面后即清空，开发者不会在服务端留存这些输入内容。
        </p>
      </LegalSection>

      <LegalSection id="usage" title="四、信息的使用规则">
        <p>开发者将会在本隐私政策所明示的用途内使用收集的信息。</p>
        <p>
          如开发者使用你的信息超出本政策目的或合理范围，开发者必须在变更使用目的或范围前，再次通过小程序内或官网页面说明方式告知并征得你的明示同意。
        </p>
      </LegalSection>

      <LegalSection id="sharing" title="五、信息的对外提供与公开披露">
        <p>
          开发者承诺，不会主动共享或转让你的信息至任何第三方；如存在确需共享或转让时，开发者应当直接征得或确认第三方征得你的单独同意。
        </p>
        <p>
          开发者承诺，不会对外公开披露你的信息；如必须公开披露时，开发者应当向你告知公开披露的目的、披露信息的类型及可能涉及的信息，并征得你的单独同意。
        </p>
        <p>
          在家庭照护手帐或交换手帐场景中，记录对哪些家庭成员可见，完全由你主动发起邀请、接受授权及调整组内隐私设置决定，属于你自主使用的产品协作能力，不属于开发者擅自向第三方对外提供信息。
        </p>
      </LegalSection>

      <LegalSection id="rights" title="六、你的权利与账户注销">
        <p>
          关于你的个人信息，你可以通过下方联系邮箱与开发者联系，依法行使查阅、复制、更正、删除等法定权利。
        </p>
        <p>
          若你在微信小程序中使用了账号，你可以通过以下任一方式申请注销：
        </p>
        <ul className="grid list-disc gap-2.5 pl-5">
          <li>
            <strong className="font-semibold text-content-primary">小程序内自助注销</strong>
            ：进入小程序「我的 → 设置 → 账户注销」，按页面两步提示确认注销影响后提交申请。
          </li>
          <li>
            <strong className="font-semibold text-content-primary">邮件联系注销</strong>
            ：发送邮件至{" "}
            <a
              href={`mailto:${legalMeta.contactEmail}`}
              className="font-medium text-brand-deep underline underline-offset-4"
            >
              {legalMeta.contactEmail}
            </a>{" "}
            提出注销申请。
          </li>
        </ul>
        <p>
          在受理你的申请后，开发者承诺在{" "}
          <strong className="font-semibold text-content-primary">十五个工作日</strong>{" "}
          内完成核查和处理，并按照法律法规要求处理你的相关信息。账户注销完成后，你的账户资料、个人健康档案以及由你建立且尚未被本人认领的家人代管档案及其中的数据将被删除且无法找回。
        </p>
      </LegalSection>

      <LegalSection id="minors" title="七、未成年人保护">
        <p>
          根据相关法律法规的规定，若你是 14 周岁以下的未成年人，你需要和你的监护人共同仔细阅读本隐私政策，并在征得监护人明示同意后继续使用小程序及相关服务。
        </p>
        <p>
          开发者将根据相关法律法规的规定及本政策内容，处理经监护人同意而收集的未成年人用户信息，并通过本政策「你的权利与账户注销」部分披露的方式保障未成年人在个人信息处理活动中的各项权利。
        </p>
      </LegalSection>

      <LegalSection id="contact" title="八、政策更新与联系我们">
        <p>
          当产品功能调整、数据处理方式变化或法律法规更新时，开发者会适时修订本隐私政策，并在页面顶部更新「更新与生效日期」。涉及小程序端收集范围变更的，将同步更新微信公众平台《小程序隐私保护指引》并在小程序内告知。
        </p>
        <p>
          如果你认为开发者未遵守上述约定，或有其他投诉建议、未成年人个人信息保护相关问题，可通过以下方式与开发者联系；涉及微信小程序端问题，你也可以向微信平台进行投诉：
        </p>
        <div className="rounded-card border border-hair bg-surface-container p-5 text-body-sm">
          <p className="font-medium text-content-primary">
            开发者主体：{legalMeta.miniprogramName}小程序开发者（个人主体）
          </p>
          <p className="mt-2 text-content-body">
            联系邮箱：
            <a
              href={`mailto:${legalMeta.contactEmail}`}
              className="font-medium text-brand-deep underline underline-offset-4"
            >
              {legalMeta.contactEmail}
            </a>
          </p>
        </div>
      </LegalSection>
    </LegalDocument>
  );
}
