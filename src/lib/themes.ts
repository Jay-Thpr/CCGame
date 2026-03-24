export interface TerminalTheme {
  id: string
  name: string
  unlockLevel: number
  variables: Record<string, string>
}

export const THEMES: TerminalTheme[] = [
  {
    id: 'default',
    name: 'Default',
    unlockLevel: 1,
    variables: {
      '--bg-primary': '#0a0a0a',
      '--bg-secondary': '#1a1a1a',
      '--text-primary': '#e0e0e0',
      '--text-secondary': '#a0a0a0',
      '--accent-green': '#00d946',
      '--accent-amber': '#ffa500',
      '--terminal-cursor': '#00d946',
      '--border-color': '#333333',
    },
  },
  {
    id: 'phosphor',
    name: 'Phosphor',
    unlockLevel: 2,
    variables: {
      '--bg-primary': '#0a0800',
      '--bg-secondary': '#111005',
      '--text-primary': '#d4a574',
      '--text-secondary': '#8b6f47',
      '--accent-green': '#f59e0b',
      '--accent-amber': '#f59e0b',
      '--terminal-cursor': '#f59e0b',
      '--border-color': '#2a2415',
    },
  },
  {
    id: 'matrix',
    name: 'Matrix',
    unlockLevel: 3,
    variables: {
      '--bg-primary': '#000500',
      '--bg-secondary': '#001000',
      '--text-primary': '#00ff41',
      '--text-secondary': '#00cc33',
      '--accent-green': '#00ff41',
      '--accent-amber': '#00ff41',
      '--terminal-cursor': '#00ff41',
      '--border-color': '#003300',
    },
  },
  {
    id: 'solarized',
    name: 'Solarized',
    unlockLevel: 4,
    variables: {
      '--bg-primary': '#002b36',
      '--bg-secondary': '#073642',
      '--text-primary': '#839496',
      '--text-secondary': '#586e75',
      '--accent-green': '#859900',
      '--accent-amber': '#b58900',
      '--terminal-cursor': '#859900',
      '--border-color': '#1a3f3f',
    },
  },
  {
    id: 'github-dark',
    name: 'GitHub Dark',
    unlockLevel: 5,
    variables: {
      '--bg-primary': '#0d1117',
      '--bg-secondary': '#161b22',
      '--text-primary': '#c9d1d9',
      '--text-secondary': '#8b949e',
      '--accent-green': '#3fb950',
      '--accent-amber': '#d29922',
      '--terminal-cursor': '#3fb950',
      '--border-color': '#30363d',
    },
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    unlockLevel: 6,
    variables: {
      '--bg-primary': '#1a1b26',
      '--bg-secondary': '#24283b',
      '--text-primary': '#a9b1d6',
      '--text-secondary': '#565f89',
      '--accent-green': '#9ece6a',
      '--accent-amber': '#e0af68',
      '--accent-blue': '#7aa2f7',
      '--terminal-cursor': '#9ece6a',
      '--border-color': '#3b4261',
    },
  },
  {
    id: 'mystery',
    name: 'Mystery',
    unlockLevel: 7,
    variables: {
      '--bg-primary': '#0f0615',
      '--bg-secondary': '#1a0f2e',
      '--text-primary': '#e0b0ff',
      '--text-secondary': '#b380d0',
      '--accent-green': '#c084fc',
      '--accent-amber': '#ff6ec7',
      '--accent-blue': '#a78bfa',
      '--terminal-cursor': '#c084fc',
      '--border-color': '#3d1f5c',
    },
  },
]

export function getThemeById(id: string): TerminalTheme {
  const theme = THEMES.find((t) => t.id === id)
  if (!theme) {
    return THEMES[0] // Fallback to default
  }
  return theme
}

export function getUnlockedThemes(level: number): TerminalTheme[] {
  return THEMES.filter((theme) => theme.unlockLevel <= level)
}

export function applyTheme(theme: TerminalTheme): void {
  if (typeof document === 'undefined') {
    return
  }

  const root = document.documentElement

  for (const [variableName, value] of Object.entries(theme.variables)) {
    root.style.setProperty(variableName, value)
  }
}
