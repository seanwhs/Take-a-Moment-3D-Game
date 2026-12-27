import { Contrast as ContrastIcon, Moon, Sun } from 'lucide-react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Button } from '@/components/ui/button'
import { usePrefs, type TextSize } from '@/lib/prefs'

export function ReadingControls({ stacked = false }: { stacked?: boolean }) {
  const { textSize, setTextSize, contrast, setContrast, theme, setTheme } = usePrefs()
  return (
    <div className={stacked ? 'flex flex-col gap-4' : 'flex items-center gap-3'}>
      <div className="flex items-center gap-3">
        <span className={stacked ? 'font-semibold' : 'sr-only'} id="text-size-label">Text size</span>
        <ToggleGroup
          type="single"
          value={textSize}
          onValueChange={(v) => v && setTextSize(v as TextSize)}
          aria-labelledby="text-size-label"
        >
          <ToggleGroupItem value="normal" aria-label="Normal text size" className="text-base">A</ToggleGroupItem>
          <ToggleGroupItem value="large" aria-label="Large text size" className="text-xl">A</ToggleGroupItem>
          <ToggleGroupItem value="xlarge" aria-label="Largest text size" className="text-3xl">A</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <Button variant="outline" size="sm" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
        {theme === 'dark' ? <Sun /> : <Moon />}
        {theme === 'dark' ? 'Day' : 'Night'}
      </Button>
      <Button
        variant="outline"
        size="sm"
        aria-pressed={contrast === 'high'}
        onClick={() => setContrast(contrast === 'high' ? 'normal' : 'high')}
        className={contrast === 'high' ? 'bg-primary text-primary-foreground hover:bg-primary/90' : ''}
      >
        <ContrastIcon />
        {stacked ? 'High contrast' : 'Contrast'}
      </Button>
    </div>
  )
}
