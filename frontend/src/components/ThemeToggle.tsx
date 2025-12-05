import { Icon } from "./Icon"
import { Button } from "./ui/button"
import { useTheme } from "./theme-provider"
import { cn } from "../lib/utils"

export function ThemeToggle({ className }: { className?: string }) {
    const { theme, setTheme } = useTheme()

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className={cn("rounded-full transition-all duration-500 overflow-hidden relative w-10 h-10 border border-transparent hover:border-black/5 dark:hover:border-white/10 hover:bg-black/5 dark:hover:bg-white/10", className)}
            title="Toggle theme"
        >
            <div className={cn(
                "absolute inset-0 flex items-center justify-center transition-all duration-500 transform",
                theme === 'dark' ? "rotate-90 opacity-0 scale-50" : "rotate-0 opacity-100 scale-100"
            )}>
                <Icon name="sun" className="h-[1.2rem] w-[1.2rem] text-orange-500" />
            </div>
            <div className={cn(
                "absolute inset-0 flex items-center justify-center transition-all duration-500 transform",
                theme === 'dark' ? "rotate-0 opacity-100 scale-100" : "-rotate-90 opacity-0 scale-50"
            )}>
                <Icon name="moon" className="h-[1.2rem] w-[1.2rem] text-blue-200" />
            </div>
            <span className="sr-only">Toggle theme</span>
        </Button>
    )
}
