import { useToasts } from "../../lib/toast";
import { CheckCircle, AlertCircle, Info } from "lucide-react";

const icons = { success: CheckCircle, error: AlertCircle, info: Info };
const colors = {
  success: "bg-green-50 border-green-500 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  error: "bg-red-50 border-red-500 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  info: "bg-blue-50 border-blue-500 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
};

export function Toaster() {
  const toasts = useToasts();
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => {
        const Icon = icons[t.type];
        return (
          <div key={t.id} className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg pointer-events-auto animate-fade-in ${colors[t.type]}`}>
            <Icon size={18} />
            <span className="text-sm font-medium">{t.message}</span>
          </div>
        );
      })}
    </div>
  );
}
