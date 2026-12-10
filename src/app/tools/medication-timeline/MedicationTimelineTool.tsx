"use client";

import { useId, useRef, useState } from "react";
import { buttonClass } from "@/components/Button";
import {
  FICTIONAL_EXAMPLE_PHASES,
  MAX_PHASE_NAME_LENGTH,
  buildMedicationTimeline,
  formatOverlapSpan,
  formatPhaseDateRange,
  getReversedDateMessage,
  validatePhaseDraft,
  type MedicationPhase,
  type PhaseDraft,
  type PhaseValidationError,
} from "./medication-timeline";
import styles from "./medication-timeline.module.css";

const EMPTY_DRAFT: PhaseDraft = {
  name: "",
  startDate: "",
  endDate: "",
};

export function MedicationTimelineTool() {
  const formId = useId();
  const nameInputRef = useRef<HTMLInputElement>(null);
  const startInputRef = useRef<HTMLInputElement>(null);
  const endInputRef = useRef<HTMLInputElement>(null);
  const nextSeqRef = useRef(1);

  const [phases, setPhases] = useState<MedicationPhase[]>([]);
  const [draft, setDraft] = useState<PhaseDraft>(EMPTY_DRAFT);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<PhaseValidationError | null>(null);
  const [statusNote, setStatusNote] = useState<string>("");

  const timeline = buildMedicationTimeline(phases);
  const liveReversedMessage = getReversedDateMessage(draft.startDate, draft.endDate);
  const activeErrorMessage = submitError?.message ?? liveReversedMessage;

  const editingPhase = editingId
    ? phases.find((phase) => phase.id === editingId) ?? null
    : null;

  const focusField = (field: PhaseValidationError["field"]) => {
    if (field === "name") nameInputRef.current?.focus();
    else if (field === "startDate") startInputRef.current?.focus();
    else endInputRef.current?.focus();
  };

  const handleDraftChange = (field: keyof PhaseDraft, value: string) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validation = validatePhaseDraft(draft);
    if (!validation.ok) {
      setSubmitError(validation.error);
      focusField(validation.error.field);
      return;
    }

    const { name, startDate, endDate } = validation.value;

    if (editingId) {
      setPhases((prev) =>
        prev.map((phase) =>
          phase.id === editingId
            ? { ...phase, name, startDate, endDate }
            : phase,
        ),
      );
      setEditingId(null);
      setDraft(EMPTY_DRAFT);
      setSubmitError(null);
      setStatusNote(`已更新阶段「${name}」，时间轴已按起始日期重新排序。`);
      return;
    }

    const seq = nextSeqRef.current++;
    const nextPhase: MedicationPhase = {
      id: `phase-${seq}`,
      name,
      startDate,
      endDate,
      inputOrder: seq,
    };

    setPhases((prev) => [...prev, nextPhase]);
    setDraft(EMPTY_DRAFT);
    setSubmitError(null);
    setStatusNote(`已添加阶段「${name}」。`);
  };

  const handleStartEdit = (phase: MedicationPhase) => {
    setEditingId(phase.id);
    setDraft({
      name: phase.name,
      startDate: phase.startDate,
      endDate: phase.endDate,
    });
    setSubmitError(null);
    setStatusNote(`正在编辑阶段「${phase.name}」。`);
    nameInputRef.current?.focus();
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
    setSubmitError(null);
    setStatusNote("已取消编辑。");
  };

  const handleDelete = (phase: MedicationPhase) => {
    setPhases((prev) => prev.filter((item) => item.id !== phase.id));
    if (editingId === phase.id) {
      setEditingId(null);
      setDraft(EMPTY_DRAFT);
      setSubmitError(null);
    }
    setStatusNote(`已删除阶段「${phase.name}」。`);
  };

  const handleClearAll = () => {
    setPhases([]);
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
    setSubmitError(null);
    setStatusNote("已清空全部阶段与输入内容。");
  };

  const handleLoadFictionalExample = () => {
    const baseSeq = nextSeqRef.current;
    nextSeqRef.current += FICTIONAL_EXAMPLE_PHASES.length;
    setPhases(
      FICTIONAL_EXAMPLE_PHASES.map((phase, index) => ({
        ...phase,
        id: `example-${baseSeq + index}`,
        inputOrder: baseSeq + index,
      })),
    );
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
    setSubmitError(null);
    setStatusNote("已填入 4 组虚构示例阶段，可继续编辑、删除或一键清空。");
  };

  const handlePrint = () => {
    window.print();
  };

  const summaryText =
    timeline.axis && timeline.items.length > 0
      ? `共 ${timeline.items.length} 个阶段 · 时间范围 ${timeline.axis.minIso} 至 ${timeline.axis.hasOngoing ? `${timeline.axis.maxKnownIso} 及之后（含 ${timeline.ongoingCount} 个未设结束日期）` : timeline.axis.maxKnownIso}`
      : "尚未添加阶段。添加后将自动按起始日期排序生成时间轴。";

  const nameInputId = `${formId}-name`;
  const startInputId = `${formId}-start`;
  const endInputId = `${formId}-end`;
  const errorId = `${formId}-error`;

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="timeline-workspace-title"
            className="text-title-2 font-semibold print:text-xl"
          >
            用药安排时间轴
          </h2>
          <p className="mt-2 text-body-sm text-content-secondary print:mt-1 print:text-xs">
            {summaryText}
          </p>
        </div>

        <div className={`${styles.noPrint} flex flex-wrap gap-2 print:hidden`}>
          <button
            type="button"
            onClick={handlePrint}
            className={buttonClass("primary", "min-h-11")}
          >
            打印 / 存为 PDF
          </button>
          {phases.length > 0 ? (
            <button
              type="button"
              onClick={handleClearAll}
              className={buttonClass("secondary", "min-h-11")}
            >
              一键清空
            </button>
          ) : (
            <button
              type="button"
              onClick={handleLoadFictionalExample}
              className={buttonClass("secondary", "min-h-11")}
            >
              填入虚构示例
            </button>
          )}
        </div>
      </div>

      {/* 打印专用手填抬头 */}
      <div className={styles.printMetaRow}>
        <span>
          记录人 / 备注 <span aria-hidden="true">________________</span>
        </span>
        <span>
          整理日期 <span aria-hidden="true">____ 年 __ 月 __ 日</span>
        </span>
      </div>

      {/* 交互录入表单：仅屏幕展示，不进打印件 */}
      <div
        className={`${styles.noPrint} mt-6 rounded-card border border-hair bg-surface-base p-4 sm:p-5 print:hidden`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-h2 font-semibold text-content-primary">
            {editingPhase
              ? `正在编辑：${editingPhase.name}`
              : "添加已有用药阶段"}
          </h3>
          <span className="text-caption text-content-secondary">
            仅存当前页面内存 · 刷新即清空
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          autoComplete="off"
          noValidate
          className="mt-4 grid gap-4"
        >
          <div>
            <label
              htmlFor={nameInputId}
              className="block text-body-sm font-medium text-content-primary"
            >
              阶段名称 <span className="text-brand-deep">*</span>
            </label>
            <input
              ref={nameInputRef}
              id={nameInputId}
              type="text"
              maxLength={MAX_PHASE_NAME_LENGTH}
              autoComplete="off"
              placeholder="例如：示例阶段一：起始适应期"
              value={draft.name}
              onChange={(event) => handleDraftChange("name", event.target.value)}
              aria-invalid={
                submitError?.field === "name" ? "true" : undefined
              }
              aria-describedby={
                submitError?.field === "name" ? errorId : undefined
              }
              className="mt-1.5 block min-h-11 w-full min-w-0 rounded-md border border-sand bg-surface-container px-3 py-2 text-body-sm text-content-primary"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={startInputId}
                className="block text-body-sm font-medium text-content-primary"
              >
                起始日期 <span className="text-brand-deep">*</span>
              </label>
              <input
                ref={startInputRef}
                id={startInputId}
                type="date"
                min="1900-01-01"
                max="2199-12-31"
                autoComplete="off"
                value={draft.startDate}
                onChange={(event) =>
                  handleDraftChange("startDate", event.target.value)
                }
                aria-invalid={
                  submitError?.field === "startDate" ? "true" : undefined
                }
                aria-describedby={
                  submitError?.field === "startDate" ? errorId : undefined
                }
                className="mt-1.5 block min-h-11 w-full min-w-0 rounded-md border border-sand bg-surface-container px-3 py-2 text-body-sm text-content-primary"
              />
            </div>

            <div>
              <label
                htmlFor={endInputId}
                className="block text-body-sm font-medium text-content-primary"
              >
                结束日期{" "}
                <span className="font-normal text-content-secondary">
                  （可选，留空表示持续中）
                </span>
              </label>
              <input
                ref={endInputRef}
                id={endInputId}
                type="date"
                min="1900-01-01"
                max="2199-12-31"
                autoComplete="off"
                value={draft.endDate}
                onChange={(event) =>
                  handleDraftChange("endDate", event.target.value)
                }
                aria-invalid={
                  submitError?.field === "endDate" || Boolean(liveReversedMessage)
                    ? "true"
                    : undefined
                }
                aria-describedby={activeErrorMessage ? errorId : undefined}
                className="mt-1.5 block min-h-11 w-full min-w-0 rounded-md border border-sand bg-surface-container px-3 py-2 text-body-sm text-content-primary"
              />
            </div>
          </div>

          {activeErrorMessage && (
            <div
              id={errorId}
              role="alert"
              className="rounded-md border border-brand-deep bg-brand-wash px-3.5 py-2.5 text-body-sm font-medium text-brand-deep"
            >
              {activeErrorMessage}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              className={buttonClass("primary", "min-h-11")}
            >
              {editingPhase ? "保存修改" : "添加到时间轴"}
            </button>
            {editingPhase && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className={buttonClass("secondary", "min-h-11")}
              >
                取消编辑
              </button>
            )}
            {phases.length > 0 && !editingPhase && (
              <button
                type="button"
                onClick={handleClearAll}
                className="min-h-11 rounded-pill px-3 py-2 text-body-sm font-medium text-brand-deep underline underline-offset-4 hover:text-content-primary"
              >
                清空当前全部阶段
              </button>
            )}
          </div>
        </form>

        <p aria-live="polite" className="mt-3 text-caption text-content-secondary">
          {statusNote ||
            "输入任意顺序的阶段后会自动按起始日期排列；同日起始与日期重叠阶段均按原输入顺序并列保留。"}
        </p>
      </div>

      {/* 重叠事实说明（中性陈述，不做临床冲突推断） */}
      {timeline.overlaps.length > 0 && (
        <div
          role="status"
          className="mt-5 rounded-md border-l-2 border-sand bg-sand-wash px-4 py-3 text-body-sm leading-relaxed text-content-body print:mt-3 print:border print:border-hair print:bg-surface-container print:py-2 print:text-xs"
        >
          <p className="font-semibold text-content-primary">
            已按原输入并列保留 {timeline.overlaps.length} 组日期重叠阶段
          </p>
          <ul className="mt-1.5 grid gap-1">
            {timeline.overlaps.map((overlap) => (
              <li key={`${overlap.firstId}-${overlap.secondId}`}>
                「{overlap.firstName}」与「{overlap.secondName}」：{formatOverlapSpan(overlap)}
              </li>
            ))}
          </ul>
          <p className="mt-1.5 text-caption text-content-secondary">
            本工具仅按日期整理已有安排，不判断是否冲突，也不提供调整建议。
          </p>
        </div>
      )}

      {/* 时间轴主体 */}
      {timeline.items.length === 0 ? (
        <>
          <div
            className={`${styles.noPrint} mt-6 rounded-card border border-dashed border-sand bg-surface-base p-6 text-center print:hidden`}
          >
            <p className="text-body-base font-medium text-content-primary">
              时间轴目前为空
            </p>
            <p className="mt-2 text-body-sm text-content-secondary">
              请在上方输入第一个阶段的「阶段名称」和「起始日期」，或先点击「填入虚构示例」查看排期与打印效果。
            </p>
          </div>

          <table
            aria-label="空白用药安排时间轴手填表"
            className={styles.blankPrintTable}
          >
            <thead>
              <tr>
                <th>序号</th>
                <th>阶段名称</th>
                <th>起始日期</th>
                <th>结束日期（可留空）</th>
                <th>备注 / 状态</th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5].map((index) => (
                <tr key={index}>
                  <td>{index}</td>
                  <td />
                  <td />
                  <td />
                  <td />
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <div className="mt-6 print:mt-3">
          {/* 1. 横向时间轴总览 */}
          {timeline.axis && (
            <div className="rounded-card border border-hair bg-surface-container p-4 sm:p-5 print:rounded-none print:border-0 print:p-0">
              <h3 className="text-h2 font-semibold text-content-primary print:text-sm">
                一、时间轴总览
              </h3>
              <div className={`${styles.axisHeader} mt-3`}>
                <span>{timeline.axis.minIso}</span>
                {timeline.axis.midIso && (
                  <span className={styles.axisTickMid}>{timeline.axis.midIso}</span>
                )}
                <span className={styles.axisTickEnd}>
                  {timeline.axis.hasOngoing
                    ? `${timeline.axis.maxKnownIso} → 持续中`
                    : timeline.axis.maxKnownIso}
                </span>
              </div>

              <ol aria-label="按时间排序的阶段时间轴" className={styles.trackList}>
                {timeline.items.map((item) => {
                  const barClass = [
                    styles.trackBar,
                    item.displayIndex % 2 === 0 ? styles.trackBarAlt : "",
                    item.isOngoing ? styles.trackBarOngoing : "",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <li key={item.id} className={styles.trackRow}>
                      <div className={styles.trackMeta}>
                        <span className={styles.trackTitle}>
                          {item.displayIndex}. {item.name}
                        </span>
                        <span className={styles.trackDates}>
                          {formatPhaseDateRange(item)}
                          {item.durationDays !== null
                            ? ` · 共 ${item.durationDays} 天`
                            : ""}
                        </span>
                      </div>

                      <div className={styles.trackRail} aria-hidden="true">
                        <div
                          className={barClass}
                          style={{
                            left: `${item.barLeftPct}%`,
                            width: `${item.barWidthPct}%`,
                          }}
                        >
                          {item.isOngoing && (
                            <span className={styles.ongoingArrow}>持续中 →</span>
                          )}
                        </div>
                      </div>

                      {(item.isSameStartDate ||
                        item.overlappingIds.length > 0 ||
                        item.isOngoing) && (
                        <div className="mt-1.5 flex flex-wrap gap-1.5 print:hidden">
                          {item.isSameStartDate && (
                            <span className="rounded-pill bg-sand-wash px-2 py-0.5 text-caption text-content-body">
                              同日起始
                            </span>
                          )}
                          {item.overlappingIds.length > 0 && (
                            <span className="rounded-pill bg-brand-wash px-2 py-0.5 text-caption text-brand-deep">
                              与 {item.overlappingIds.length} 个阶段时间重叠 · 并列保留
                            </span>
                          )}
                          {item.isOngoing && (
                            <span className="rounded-pill bg-tile-plans-from px-2 py-0.5 text-caption text-tile-plans-ink">
                              未设结束日期
                            </span>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          {/* 2. 阶段明细列表（移动端卡片 + 桌面端/打印表格） */}
          <div className="mt-6 print:mt-4">
            <h3 className="text-h2 font-semibold text-content-primary print:text-sm">
              二、按时间顺序明细
            </h3>

            {/* 移动端卡片列表 */}
            <ol className="mt-3 grid gap-3 md:hidden print:hidden">
              {timeline.items.map((item) => (
                <li
                  key={item.id}
                  className="rounded-card border border-hair bg-surface-base p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-body-base font-semibold text-content-primary">
                      {item.displayIndex}. {item.name}
                    </p>
                    {editingId === item.id && (
                      <span className="shrink-0 rounded-pill bg-brand-wash px-2.5 py-0.5 text-caption font-medium text-brand-deep">
                        编辑中
                      </span>
                    )}
                  </div>
                  <dl className="mt-2 grid gap-1 text-body-sm text-content-secondary">
                    <div className="flex justify-between gap-3">
                      <dt>起始日期</dt>
                      <dd className={`${styles.tabular} font-medium text-content-primary`}>
                        {item.startDate}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt>结束日期</dt>
                      <dd className={`${styles.tabular} font-medium text-content-primary`}>
                        {item.isOngoing ? "未设结束日期（持续中）" : item.endDate}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt>时长 / 备注</dt>
                      <dd className="text-right text-content-body">
                        {item.durationDays !== null
                          ? `共 ${item.durationDays} 天`
                          : "持续中"}
                        {item.overlappingIds.length > 0 ? " · 重叠并列保留" : ""}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-hair pt-3">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(item)}
                      className={buttonClass("secondary", "min-h-11 flex-1")}
                    >
                      编辑
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="min-h-11 flex-1 rounded-pill border border-hair bg-surface-container px-4 py-2 text-body-sm font-medium text-brand-deep transition-colors hover:border-brand-deep"
                    >
                      删除
                    </button>
                  </div>
                </li>
              ))}
            </ol>

            {/* 桌面端与打印表格 */}
            <div className="mt-3 hidden md:block print:block">
              <table
                aria-label="按起始日期排序的用药阶段明细"
                className={styles.detailTable}
              >
                <thead>
                  <tr>
                    <th scope="col" className="w-14">
                      序号
                    </th>
                    <th scope="col">阶段名称</th>
                    <th scope="col" className="w-32">
                      起始日期
                    </th>
                    <th scope="col" className="w-36">
                      结束日期
                    </th>
                    <th scope="col" className="w-44">
                      时长 / 状态
                    </th>
                    <th scope="col" className="w-32 print:hidden">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {timeline.items.map((item) => (
                    <tr key={item.id}>
                      <td className={styles.tabular}>{item.displayIndex}</td>
                      <td className="font-medium text-content-primary">
                        {item.name}
                      </td>
                      <td className={styles.tabular}>{item.startDate}</td>
                      <td className={styles.tabular}>
                        {item.isOngoing ? "持续中（未结束）" : item.endDate}
                      </td>
                      <td>
                        <span>
                          {item.durationDays !== null
                            ? `共 ${item.durationDays} 天`
                            : "未设结束日期"}
                        </span>
                        {item.isSameStartDate && (
                          <span className="block text-caption text-content-secondary">
                            同日起始（按输入顺序）
                          </span>
                        )}
                        {item.overlappingIds.length > 0 && (
                          <span className="block text-caption text-brand-deep print:text-content-primary">
                            时间重叠 · 按原输入保留
                          </span>
                        )}
                      </td>
                      <td className="print:hidden">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(item)}
                            className="text-body-sm font-medium text-brand-deep underline underline-offset-4 hover:text-content-primary"
                          >
                            编辑
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="text-body-sm font-medium text-content-secondary underline underline-offset-4 hover:text-content-primary"
                          >
                            删除
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <p className="mt-5 text-body-sm text-content-secondary print:mt-4 print:text-xs">
        本时间轴仅用于整理用户已有的阶段安排，不提供医学判断、用药冲突提示或调整建议；具体用药与变更请遵循医生或药师指导。
      </p>
    </>
  );
}
