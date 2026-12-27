import { RotateCcw } from "lucide-react";
import {
  AccentPreset,
  ChatDensity,
  ContentWidth,
  DEFAULT_SETTINGS,
  ThemeMode,
  ThinkingLevel,
  WorkspaceSettings,
} from "@/src/types/chat";
import { cn } from "@/src/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/src/components/ui/sheet";
import { Switch } from "@/src/components/ui/switch";
import { Separator } from "@/src/components/ui/separator";
import { Button } from "@/src/components/ui/button";
import { ClearData } from "./ClearData";
import { MyTools } from "./MyTools";
import { DarijaModel } from "./DarijaModel";
import { DoclingSetting } from "./DoclingSetting";
import { NetSearch } from "./NetSearch";
import { DeskSettings, PhoneSettings } from "./PhoneSettings";
import { SpeechSetting } from "./SpeechSetting";
import { ApiKeys, LocalTip } from "./ModelsDialog";

interface SettingsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: WorkspaceSettings;
  onUpdateSettings: (patch: Partial<WorkspaceSettings>) => void;
  /** What is running stops before the data is cleared. */
  onClear: () => void;
}

const ACCENT_OPTIONS: Array<{ id: AccentPreset; label: string; swatch: string }> = [
  { id: "ember", label: "Ember", swatch: "bg-[radial-gradient(circle_at_50%_0%,#440300_30%,#e77702_68%,#fdeee3)]" },
  { id: "horizon", label: "Horizon", swatch: "bg-[radial-gradient(circle_at_50%_0%,#03173f_30%,#1c7dff_68%,#e4f0ff)]" },
  { id: "cobalt", label: "Cobalt", swatch: "bg-[radial-gradient(circle_at_50%_0%,#16193f_30%,#4a6bf5_68%,#e6ebff)]" },
  { id: "emerald", label: "Emerald", swatch: "bg-[radial-gradient(circle_at_50%_0%,#00281b_30%,#0ab57a_68%,#e2f7ec)]" },
  { id: "slate", label: "Slate", swatch: "bg-[radial-gradient(circle_at_50%_0%,#202023_30%,#91949a_68%,#f2f2f4)]" },
  { id: "amber", label: "Amber", swatch: "bg-[radial-gradient(circle_at_50%_0%,#351800_30%,#e0a105_68%,#fdf1d6)]" },
];

export function SettingsSheet({
  open,
  onOpenChange,
  settings,
  onUpdateSettings,
  onClear,
}: SettingsSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Customize workspace</SheetTitle>
          <SheetDescription>
            Adjust appearance, layout density, reasoning depth, and active agent tools.
          </SheetDescription>
        </SheetHeader>

        <div className="relay-scroll flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Theme */}
          <section className="space-y-2.5">
            <h3 className="font-display text-xs font-semibold text-foreground">
              Appearance
            </h3>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-surface-muted p-1">
              {(["light", "dark", "system"] as ThemeMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateSettings({ theme: mode })}
                  className={cn(
                    "rounded-md py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer",
                    settings.theme === mode
                      ? "bg-surface text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
          </section>

          {/* Theme: the sky behind the window, the ball and every colour */}
          <section className="space-y-2.5">
            <h3 className="font-display text-xs font-semibold text-foreground">
              Theme
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {ACCENT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({ accent: opt.id })}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer",
                    settings.accent === opt.id
                      ? "border-accent bg-accent-soft text-accent-text"
                      : "border-border bg-background text-foreground hover:bg-surface-muted"
                  )}
                >
                  <span className={cn("h-3.5 w-3.5 rounded-full ring-1 ring-border-strong", opt.swatch)} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Layout */}
          <section className="space-y-3">
            <h3 className="font-display text-xs font-semibold text-foreground">
              Layout
            </h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Message density</span>
                <div className="flex items-center gap-1 rounded-lg bg-surface-muted p-0.5">
                  {(["comfortable", "compact"] as ChatDensity[]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => onUpdateSettings({ density: d })}
                      className={cn(
                        "rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer",
                        settings.density === d
                          ? "bg-surface text-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Reading width</span>
                <div className="flex items-center gap-1 rounded-lg bg-surface-muted p-0.5">
                  {(["focused", "wide"] as ContentWidth[]).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => onUpdateSettings({ width: w })}
                      className={cn(
                        "rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors cursor-pointer",
                        settings.width === w
                          ? "bg-surface text-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <Separator />

          <DarijaModel open={open} settings={settings} onUpdateSettings={onUpdateSettings} />

          <Separator />

          {/* Agent capabilities */}
          <section className="space-y-3.5">
            <h3 className="font-display text-xs font-semibold text-foreground">
              Agent capabilities
            </h3>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-foreground">Agent tools</p>
                <p className="text-[11px] text-subtle-foreground">
                  Excel, Word, PDF, charts, map data (GIS), news
                </p>
              </div>
              <Switch
                checked={settings.enableFunctionTools}
                onCheckedChange={(checked) =>
                  onUpdateSettings({ enableFunctionTools: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-foreground">Plan before acting · التخطيط قبل التنفيذ</p>
                <p className="text-[11px] text-subtle-foreground">
                  Writes a JSON plan (intent, missing info, steps) in the thinking panel, then executes it
                </p>
              </div>
              <Switch
                checked={settings.planFirst ?? true}
                disabled={!settings.enableFunctionTools}
                onCheckedChange={(checked) => onUpdateSettings({ planFirst: checked })}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-foreground">Check the work · مراجعة العمل</p>
                <p className="text-[11px] text-subtle-foreground">
                  Reviews files and answers against the request and quality standards, and fixes problems before showing them
                </p>
              </div>
              <Switch
                checked={settings.reviewWork ?? true}
                disabled={!settings.enableFunctionTools}
                onCheckedChange={(checked) => onUpdateSettings({ reviewWork: checked })}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-foreground">Work more · عمل أعمق</p>
                <p className="text-[11px] text-subtle-foreground">
                  Every page is planned, then written and checked one by one. Presentations and reports on a subject are always made this way with a model of your computer; on = also videos, reports from your files, and online models. Slower, much better
                </p>
              </div>
              <Switch
                checked={settings.workMore ?? false}
                disabled={!settings.enableFunctionTools}
                onCheckedChange={(checked) => onUpdateSettings({ workMore: checked })}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-foreground">Browser control · التحكم في المتصفح</p>
                <p className="text-[11px] text-subtle-foreground">Opens web pages in the side panel, reads, clicks and fills them. It asks before paying, sending or deleting</p>
              </div>
              <Switch
                checked={settings.browserTools ?? true}
                disabled={!settings.enableFunctionTools}
                onCheckedChange={(checked) => onUpdateSettings({ browserTools: checked })}
              />
            </div>

            <NetSearch open={open} />

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-foreground">Make videos · إنشاء الفيديو</p>
                <p className="text-[11px] text-subtle-foreground">MP4 videos with your figures, charts and pictures</p>
              </div>
              <Switch
                checked={settings.videoTools ?? true}
                disabled={!settings.enableFunctionTools}
                onCheckedChange={(checked) => onUpdateSettings({ videoTools: checked })}
              />
            </div>

            <div className="space-y-1.5 pt-1">
              <p className="text-xs font-medium text-foreground">Reasoning depth</p>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-surface-muted p-1">
                {(["low", "medium", "high"] as ThinkingLevel[]).map(
                  (lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onUpdateSettings({ thinkingLevel: lvl })}
                      className={cn(
                        "rounded-md py-1.5 text-[11px] font-medium capitalize transition-colors cursor-pointer",
                        settings.thinkingLevel === lvl
                          ? "bg-surface text-foreground shadow-xs"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {lvl}
                    </button>
                  )
                )}
              </div>
            </div>
          </section>

          <Separator />

          {/* Trace display */}
          <section className="space-y-3.5">
            <h3 className="font-display text-xs font-semibold text-foreground">
              Display defaults
            </h3>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-foreground">
                  Expand reasoning steps
                </p>
                <p className="text-[11px] text-subtle-foreground">
                  Show thought summaries automatically
                </p>
              </div>
              <Switch
                checked={settings.autoExpandReasoning}
                onCheckedChange={(checked) =>
                  onUpdateSettings({ autoExpandReasoning: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-foreground">
                  Expand tool calls
                </p>
                <p className="text-[11px] text-subtle-foreground">
                  Open structured outputs by default
                </p>
              </div>
              <Switch
                checked={settings.autoExpandToolCalls}
                onCheckedChange={(checked) =>
                  onUpdateSettings({ autoExpandToolCalls: checked })
                }
              />
            </div>
          </section>

          <Separator />

          <section className="space-y-3">
            <h3 className="font-display text-xs font-semibold text-foreground">AI models · نماذج الذكاء الاصطناعي</h3>
            <ApiKeys onModel={(model) => onUpdateSettings({ model })} />
            <LocalTip />
          </section>

          <Separator />

          <section className="space-y-3">
            <h3 className="font-display text-xs font-semibold text-foreground">Documents and sound</h3>
            <DoclingSetting open={open} />
            <SpeechSetting open={open} />
          </section>

          <Separator />

          <PhoneSettings open={open} />
          {window.ordoDesktop?.desk && <><Separator /><DeskSettings open={open} /></>}

          <Separator />

          <MyTools open={open} />

          <Separator />

          {/* System instruction */}
          <section className="space-y-2">
            <label
              htmlFor="system-instruction-input"
              className="block font-display text-xs font-semibold text-foreground"
            >
              Extra instructions (optional)
            </label>
            <p className="text-[11px] text-subtle-foreground">
              Added to IDARA's built-in instructions (data/system_prompt.md).
            </p>
            <textarea
              id="system-instruction-input"
              value={settings.systemInstruction}
              onChange={(e) =>
                onUpdateSettings({ systemInstruction: e.target.value })
              }
              rows={4}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs leading-relaxed text-foreground placeholder:text-subtle-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </section>

          <Separator />

          <ClearData onBefore={onClear} />
        </div>

        <div className="border-t border-border px-5 py-3.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => onUpdateSettings({ ...DEFAULT_SETTINGS })}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset defaults
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
