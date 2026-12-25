import Link from "next/link";
import {
  LegalCallout,
  LegalDocument,
  LegalSection,
  type LegalTocItem,
} from "@/components/LegalDocument";
import { legalMeta, privacyPageMeta, termsPageMeta } from "@/lib/legal";
import { toolsIndex } from "@/lib/product-pages";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  data: {
    meta_title: termsPageMeta.seoTitle,
    meta_description: termsPageMeta.description,
  },
  path: termsPageMeta.path,
});

const toc: readonly LegalTocItem[] = [
  { id: "scope", label: "一、协议主体与服务范围" },
  { id: "medical-boundary", label: "二、非医疗服务与免责声明" },
  { id: "family-care", label: "三、家庭照护与代管责任" },
  { id: "account", label: "四、账号、使用规范与注销" },
  { id: "continuity", label: "五、个人主体运营与服务变更" },
  { id: "ip", label: "六、知识产权" },
  { id: "privacy", label: "七、隐私保护" },
  { id: "updates", label: "八、协议更新、适用法律与联系我们" },
];

export default function TermsPage() {
  return (
    <LegalDocument
      title={termsPageMeta.title}
      subtitle="说明使用萱草日签官方网站与微信小程序时的服务范围、非医疗使用边界，以及你我各自的权利与责任。"
      updatedAt={termsPageMeta.updatedAt}
      scope={`官方网站（${legalMeta.siteDomain}）及「${legalMeta.miniprogramName}」微信小程序`}
      toc={toc}
      companion={{
        href: privacyPageMeta.path,
        label: privacyPageMeta.title,
        description:
          "想了解我们收集哪些个人信息、官网本地工具的隐私边界及账户注销处理时限，请查阅《隐私政策》。",
      }}
    >
      <LegalSection id="scope" title="一、协议主体与服务范围">
        <p>
          欢迎使用「{legalMeta.brandName}」（包括官方网站 {legalMeta.siteDomain} 及「
          {legalMeta.miniprogramName}」微信小程序，以下统称「本服务」）。本协议由 {legalMeta.brandName}
          开发者（个人主体，以下简称「开发者」）与使用本服务的用户（以下简称「你」）共同遵守。
        </p>
        <p>
          你在访问本网站、使用免费打印工具或登录使用微信小程序前，请仔细阅读本协议，尤其是关于
          <strong className="font-semibold text-content-primary">非医疗服务与免责声明</strong>
          的条款。你继续使用本服务，即视为已理解并同意接受本协议约束。
        </p>
        <ul className="grid list-disc gap-2.5 pl-5">
          <li>
            <strong className="font-semibold text-content-primary">微信小程序端</strong>
            ：面向个人与家庭，提供整理已有用药与补剂计划、确认或跳过当次安排、随手记下临时用药、回看计划调整历史以及获授权家人协同记录等功能。小程序运行于微信生态内，你同时应遵守《微信软件许可及服务协议》及微信小程序平台相关规范。
          </li>
          <li>
            <strong className="font-semibold text-content-primary">官方网站端</strong>
            ：提供产品介绍、使用指南、更新日志、产品主张以及免登录使用的
            <Link
              href={toolsIndex.path}
              className="mx-1 font-medium text-brand-deep underline underline-offset-4"
            >
              免费 A4 打印与本地整理工具
            </Link>
            。
          </li>
          <li>
            <strong className="font-semibold text-content-primary">规划中的扩展形态</strong>
            ：官网提及但尚未正式开放的形态或能力（如桌面网页工作区、远程 MCP 接入等）仅作产品方向说明，不构成已生效的服务承诺；正式开放时以届时公布的功能范围与规则为准。
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="medical-boundary" title="二、非医疗服务与免责声明">
        <LegalCallout title="重要提示：本服务不是医疗器械，也不提供医疗建议">
          <p>
            {legalMeta.brandName} 仅作为个人与家庭整理既有安排、留存实际记录的日常手帐与打印工具，
            <strong className="font-semibold text-content-primary">
              不提供医学诊断、治疗方案、用药指导、处方审核、剂量调整或药物相互作用判断
            </strong>
            。
          </p>
        </LegalCallout>
        <ul className="grid list-disc gap-2.5 pl-5">
          <li>
            <strong className="font-semibold text-content-primary">不提供主动到点提醒</strong>
            ：本服务聚焦于记录整理与事实核对，不提供也不能替代主动到点服药提醒、急救报警或生命体征监测功能。
          </li>
          <li>
            <strong className="font-semibold text-content-primary">没有记录不代表没有服药</strong>
            ：页面中未显示记录不意味着本人未曾服药；已显示的记录也仅反映录入人当时提交的记载内容，不能替代医疗文书、病历或正式医嘱。
          </li>
          <li>
            <strong className="font-semibold text-content-primary">严格遵循医嘱</strong>
            ：任何开始服药、调整剂量、更换药品、停药或复诊决策，均应以执业医师、药师的专业指导及药品说明书为准。因未按医嘱服药、漏记、误记或仅依赖本服务记录而导致的医疗、健康或照护风险，由用户自行承担。
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="family-care" title="三、家庭照护与代管责任">
        <p>
          当你使用照护手帐、交换手帐或为没有微信账号的家人建立代管档案时，你承诺并同意：
        </p>
        <ul className="grid list-disc gap-2.5 pl-5">
          <li>
            你与被照护人或受邀成员之间存在真实、合法的家庭或照护关系，并在录入、查看或代记他人健康与用药信息前，已取得被照护人本人或其合法监护人的知情与同意。
          </li>
          <li>
            请妥善保管家庭邀请卡片与分享链接，不要将其转发给无关人员。如家庭关系、照护分工或授权意愿发生变化，请及时在小程序内调整成员权限或隐私设置。
          </li>
          <li>
            家庭成员之间在手帐中显示的「看过」「代记」或「已确认」状态，仅用于日常照护沟通与事实交接，不代表医疗批准，也不构成法定监护责任或医疗责任的转移。
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="account" title="四、账号、使用规范与注销">
        <ul className="grid list-disc gap-2.5 pl-5">
          <li>
            <strong className="font-semibold text-content-primary">账号依托微信体系</strong>
            ：微信小程序依托你的微信账号提供登录识别，请你妥善保护微信账号及终端设备安全。因设备遗失、账号出借或个人保管不当造成的记录泄露或误操作，需由你自行承担相应后果。
          </li>
          <li>
            <strong className="font-semibold text-content-primary">合法合规使用</strong>
            ：使用本服务时，你应遵守中华人民共和国法律法规及微信平台规则，不得录入、传播违法违规或侵害他人合法权益的内容，不得实施恶意抓取、逆向攻击、干扰接口或破坏服务稳定性的行为。
          </li>
          <li>
            <strong className="font-semibold text-content-primary">账户注销</strong>
            ：你可随时在微信小程序「我的 → 设置 → 账户注销」中查看注销影响并提交自助注销申请，或通过邮件联系开发者申请注销。注销完成后，你的账户资料、个人健康档案以及由你建立且尚未被本人认领的家人代管档案及其中的数据将被删除且无法恢复；若你开通了后续相关权益，按开通时明示的规则处理。
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="continuity" title="五、个人主体运营与服务变更">
        <p>
          本服务目前由个人开发者独立维护。受限于客观网络环境、云基础设施、微信小程序平台规则调整或不可抗力等因素，本服务可能因系统维护、版本迭代或外部政策变化而出现短暂中断、部分功能调整或终止。
        </p>
        <p>
          如发生影响核心使用的重大变更或停止服务，开发者将尽力提前通过小程序或官方网站公告提示，并为你预留合理的核对或整理时间；在法律允许的范围内，开发者不对服务的绝对不间断性或零故障作出保证。
        </p>
        <p>
          对于长期复诊或关键治疗阶段的重要用药历史，建议你结合官网提供的免费 A4 打印工具或自行留存必要的纸质/本地备份。
        </p>
      </LegalSection>

      <LegalSection id="ip" title="六、知识产权">
        <p>
          本服务的页面设计、文字说明、表格版式、程序代码及相关品牌标识的知识产权归开发者依法享有（其中使用的第三方开源组件或微信平台能力，其知识产权归各自权利人享有）。
        </p>
        <p>
          官方网站提供的免费打印与本地整理工具所生成的 A4 表格及页面结果，可供个人及家庭日常照护非商业使用；未经开发者书面许可，不得用于商业转售或冒用 {legalMeta.brandName} 名义对外提供服务。
        </p>
        <p>
          你在小程序中自行录入的个人及家庭用药记录内容，其相关权益归你或对应合法权利人所有。
        </p>
      </LegalSection>

      <LegalSection id="privacy" title="七、隐私保护">
        <p>
          开发者高度重视个人信息与家庭健康记录的隐私边界。关于信息收集范围、本地工具隔离机制、数据保存、对外提供规则与权利响应方式，请详细阅读《
          <Link
            href={privacyPageMeta.path}
            className="font-medium text-brand-deep underline underline-offset-4"
          >
            {privacyPageMeta.title}
          </Link>
          》。《隐私政策》构成本协议不可分割的组成部分。
        </p>
      </LegalSection>

      <LegalSection id="updates" title="八、协议更新、适用法律与联系我们">
        <p>
          开发者可根据产品功能演进或法律法规变化适时修订本协议，并在本页面公布最新版本及更新日期。修订后的协议自公布之日起生效；如你不同意修订内容，可停止使用本服务并按第四条方式注销账号。
        </p>
        <p>
          本协议的订立、效力、履行、解释与争议解决均适用中华人民共和国法律。如因本协议产生争议，双方应首先友好协商解决；协商不成的，任何一方可依法向有管辖权的人民法院提起诉讼。
        </p>
        <div className="rounded-card border border-hair bg-surface-container p-5 text-body-sm">
          <p className="font-medium text-content-primary">
            开发者主体：{legalMeta.brandName}开发者（个人主体）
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
