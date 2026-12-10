"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { buttonClass } from "@/components/Button";
import {
  BLANK_ROW_COUNT,
  LOG_COLUMNS,
  buildMedicationLogSheet,
  formatDayWithWeekday,
  formatLocalIsoDate,
  type MedicationLogMode,
} from "./medication-log";
import styles from "./medication-log.module.css";

const subscribeNoop = () => () => {};

function useIsHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

function useClientTodayIso(): string {
  return useSyncExternalStore(
    subscribeNoop,
    () => formatLocalIsoDate(),
    () => "",
  );
}

const blankRows = Array.from({ length: BLANK_ROW_COUNT }, (_, index) => index);
const dataColumns = LOG_COLUMNS.slice(1);

const activeModeClass =
  "flex-1 rounded-pill bg-marketing-peach px-4 py-2 text-body-sm font-semibold text-content-primary transition-colors";
const inactiveModeClass =
  "flex-1 rounded-pill px-4 py-2 text-body-sm font-medium text-content-secondary transition-colors hover:text-content-primary";

export function MedicationLogSheet() {
  const dateInputId = useId();
  const hydrated = useIsHydrated();
  const clientToday = useClientTodayIso();

  const [mode, setMode] = useState<MedicationLogMode>("daily");
  // null 表示跟随客户端当天；空字符串表示用户主动清空日期，切回通用空白表。
  const [userDate, setUserDate] = useState<string | null>(null);

  const effectiveDate = hydrated ? (userDate ?? clientToday) : "";
  const sheet = buildMedicationLogSheet(mode, effectiveDate);

  const handleModeChange = (nextMode: MedicationLogMode) => {
    setMode(nextMode);
    if (userDate === "" && clientToday) {
      setUserDate(clientToday);
    }
  };

  const handleClearDate = () => {
    setUserDate("");
  };

  const handlePrint = () => {
    window.print();
  };

  const isDaily = sheet.kind === "daily";
  const isWeekly = sheet.kind === "weekly";

  const sheetKindLabel = isDaily ? " · 日表" : isWeekly ? " · 周表" : "";

  const tableAriaLabel =
    sheet.kind === "daily"
      ? `${sheet.days[0].iso} 服药记录日表`
      : sheet.kind === "weekly"
        ? `${sheet.days[0].iso} 至 ${sheet.days[sheet.days.length - 1].iso} 服药记录周表`
        : "服药记录空表";

  const summaryText =
    sheet.kind === "daily"
      ? `当前生成日表：${formatDayWithWeekday(sheet.days[0])}，共 ${sheet.rowsPerDay} 行记录栏，适配 1 页 A4 竖版。`
      : sheet.kind === "weekly"
        ? `当前生成周表：${formatDayWithWeekday(sheet.days[0])} 至 ${formatDayWithWeekday(sheet.days[sheet.days.length - 1])}，连续 7 天（每天 ${sheet.rowsPerDay} 行），适配 1 页 A4 竖版。`
        : "当前展示通用空白记录表，共 12 行，打印后可手写日期。";

  const tableClassName = isWeekly
    ? `${styles.logTable} ${styles.weeklyTable}`
    : styles.logTable;

  return (
    <>
      <h2 id="medication-log-title" className="text-title-2 font-semibold">
        服药记录表
        {sheetKindLabel && (
          <span className={styles.sheetKind}>{sheetKindLabel}</span>
        )}
        <span className="print:hidden">（可打印）</span>
      </h2>

      <p className="mt-3 leading-relaxed text-content-secondary print:hidden">
        每次服药留一行。把已确认的计划时间和实际服用时间分开记。没有预先安排时，计划时间可以留空。
        帮家人记录时，可在备注里写下记录人和需要交接的情况。
      </p>

      <p className="mt-3 text-body-sm text-content-secondary print:hidden">
        {hydrated
          ? "选择起始日期和日表或周表后，直接打印或存为 PDF；也可按 Ctrl+P 或 ⌘P，输出 1 页 A4 竖版。"
          : "打开浏览器菜单选择「打印」。电脑上也可按 Ctrl+P 或 ⌘P，预览一页 A4 空表。"}
      </p>

      <noscript>
        <p className="mt-2 text-body-sm text-content-secondary print:hidden">
          当前未启用 JavaScript，保留原有通用空白 A4 记录表，可直接打印并手写日期。
        </p>
      </noscript>

      {hydrated && (
        <div
          aria-label="服药记录表生成选项"
          className={`${styles.controls} rounded-card border border-hair bg-surface-base p-4 print:hidden`}
        >
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
            <div>
              <span
                id={`${dateInputId}-mode`}
                className="block text-body-sm font-medium text-content-primary"
              >
                记录周期
              </span>
              <div
                role="group"
                aria-labelledby={`${dateInputId}-mode`}
                className="mt-2 flex min-h-11 items-center rounded-pill border border-sand bg-surface-container p-1"
              >
                <button
                  type="button"
                  aria-pressed={isDaily}
                  onClick={() => handleModeChange("daily")}
                  className={isDaily ? activeModeClass : inactiveModeClass}
                >
                  日表（当天）
                </button>
                <button
                  type="button"
                  aria-pressed={isWeekly}
                  onClick={() => handleModeChange("weekly")}
                  className={isWeekly ? activeModeClass : inactiveModeClass}
                >
                  周表（7 天）
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor={dateInputId}
                className="block text-body-sm font-medium text-content-primary"
              >
                起始日期
              </label>
              <input
                id={dateInputId}
                type="date"
                min="2000-01-01"
                max="2099-12-31"
                value={effectiveDate}
                onChange={(event) => setUserDate(event.target.value)}
                className="mt-2 block min-h-11 w-full rounded-md border border-sand bg-surface-container px-3 py-2 text-body-sm text-content-primary"
              />
            </div>

            <div className="flex flex-wrap gap-2 sm:justify-end">
              <button
                type="button"
                onClick={handlePrint}
                className={buttonClass("primary", "min-h-11 flex-1 sm:flex-initial")}
              >
                打印 / 存为 PDF
              </button>
              {effectiveDate !== "" && (
                <button
                  type="button"
                  onClick={handleClearDate}
                  className={buttonClass("secondary", "min-h-11")}
                >
                  空白通用表
                </button>
              )}
            </div>
          </div>

          <p aria-live="polite" className="mt-3 text-body-sm text-content-secondary">
            {summaryText}
          </p>
        </div>
      )}

      <div className="mt-6">
        <p className={styles.paperFields}>
          <span>
            服药人 <span aria-hidden="true">____________</span>
          </span>
          <span>
            记录日期{" "}
            {sheet.kind === "daily" ? (
              <strong className={`${styles.paperDateValue} font-medium`}>
                {formatDayWithWeekday(sheet.days[0])}
              </strong>
            ) : sheet.kind === "weekly" ? (
              <strong className={`${styles.paperDateValue} font-medium`}>
                {formatDayWithWeekday(sheet.days[0])} 至{" "}
                {formatDayWithWeekday(sheet.days[sheet.days.length - 1])}（共 7 天）
              </strong>
            ) : (
              <span aria-hidden="true">____________ 至 ____________</span>
            )}
          </span>
        </p>

        <div className={styles.tableWrap}>
          <table aria-label={tableAriaLabel} className={tableClassName}>
            <thead>
              <tr>
                {LOG_COLUMNS.map((column) => (
                  <th key={column} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>

            {sheet.kind === "blank" ? (
              <tbody>
                {blankRows.map((row) => (
                  <tr key={row}>
                    {LOG_COLUMNS.map((column) => (
                      <td key={column} />
                    ))}
                  </tr>
                ))}
              </tbody>
            ) : (
              sheet.days.map((day) => (
                <tbody key={day.iso} className={styles.dayGroup}>
                  {Array.from({ length: sheet.rowsPerDay }, (_, rowIndex) => (
                    <tr key={`${day.iso}-${rowIndex}`}>
                      {rowIndex === 0 && (
                        <th
                          scope="rowgroup"
                          rowSpan={sheet.rowsPerDay}
                          className={styles.dateCell}
                        >
                          <span className={styles.dateIso}>{day.iso}</span>
                          <span className={styles.dateWeekday}>{day.weekday}</span>
                        </th>
                      )}
                      {dataColumns.map((column) => (
                        <td key={column} />
                      ))}
                    </tr>
                  ))}
                </tbody>
              ))
            )}
          </table>
        </div>

        <p className="mt-2 text-caption text-content-secondary sm:hidden print:hidden">
          小屏查看时可左右滑动表格预览全部字段；打印时自动排版为整页 A4。
        </p>
      </div>

      <p className={`${styles.printNote} text-body-sm text-content-secondary`}>
        状态可记「已服」或「未服」。如未服，实际服用时间留空，原因可写在备注里。
      </p>
    </>
  );
}
