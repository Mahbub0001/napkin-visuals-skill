#!/usr/bin/env bash
set -euo pipefail

# Universal global installer for the napkin-visuals AI Agent Skill (macOS / Linux)
# Usage:
#   ./install.sh                # Install to detected agent dirs (and ~/.agents/skills)
#   ./install.sh --all          # Install to all supported global agent dirs
#   ./install.sh --agent claude # Install to a specific agent (claude|antigravity|cursor|codex|opencode|gemini|copilot|agents)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_SRC="${SCRIPT_DIR}/skills/napkin-visuals"
SKILL_NAME="napkin-visuals"

if [[ ! -f "${SKILL_SRC}/SKILL.md" ]]; then
  echo "Error: skill source not found at ${SKILL_SRC}" >&2
  exit 1
fi

MODE="detected"
TARGET_AGENT=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --all)
      MODE="all"
      shift
      ;;
    --agent)
      if [[ $# -lt 2 ]]; then
        echo "Error: --agent requires a value." >&2
        exit 1
      fi
      MODE="single"
      TARGET_AGENT="$(printf '%s' "$2" | tr '[:upper:]' '[:lower:]')"
      shift 2
      ;;
    -h|--help)
      cat <<'EOF'
Usage: ./install.sh [--all | --agent <name>]

Agents:
  agents       ~/.agents/skills (Codex, Cursor, OpenCode, Gemini CLI, GitHub Copilot, Cline, Windsurf)
  antigravity  ~/.gemini/config/skills
  claude       ~/.claude/skills
  cursor       ~/.cursor/skills
  codex        ~/.codex/skills
  opencode     ~/.config/opencode/skills
  gemini       ~/.gemini/skills
  copilot      ~/.copilot/skills
EOF
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

copy_skill() {
  local base_dir="$1"
  local dest="${base_dir}/${SKILL_NAME}"
  mkdir -p "${base_dir}"
  rm -rf "${dest}"
  cp -R "${SKILL_SRC}" "${dest}"
  chmod +x "${dest}/scripts/napkin.mjs" || true
  echo "Installed ${SKILL_NAME} -> ${dest}"
}

agent_dir() {
  case "$1" in
    agents)      printf '%s' "${HOME}/.agents/skills" ;;
    antigravity) printf '%s' "${HOME}/.gemini/config/skills" ;;
    claude)      printf '%s' "${HOME}/.claude/skills" ;;
    cursor)      printf '%s' "${HOME}/.cursor/skills" ;;
    codex)       printf '%s' "${HOME}/.codex/skills" ;;
    opencode)    printf '%s' "${HOME}/.config/opencode/skills" ;;
    gemini)      printf '%s' "${HOME}/.gemini/skills" ;;
    copilot)     printf '%s' "${HOME}/.copilot/skills" ;;
    *)
      echo "Error: unknown agent '$1'. Use --help to list valid agents." >&2
      exit 1
      ;;
  esac
}

if [[ "${MODE}" == "single" ]]; then
  copy_skill "$(agent_dir "${TARGET_AGENT}")"
elif [[ "${MODE}" == "all" ]]; then
  for a in agents antigravity claude cursor codex opencode gemini copilot; do
    copy_skill "$(agent_dir "${a}")"
  done
else
  # Always install to universal ~/.agents/skills (standard for Codex/Cursor/OpenCode/Gemini CLI/Copilot)
  copy_skill "${HOME}/.agents/skills"
  [[ -d "${HOME}/.gemini/config" || -d "${HOME}/.gemini/antigravity" ]] && copy_skill "${HOME}/.gemini/config/skills"
  [[ -d "${HOME}/.gemini/antigravity/skills" ]] && copy_skill "${HOME}/.gemini/antigravity/skills"
  [[ -d "${HOME}/.claude" ]] && copy_skill "${HOME}/.claude/skills"
  [[ -d "${HOME}/.cursor" ]] && copy_skill "${HOME}/.cursor/skills"
  [[ -d "${HOME}/.codex" ]] && copy_skill "${HOME}/.codex/skills"
  [[ -d "${HOME}/.config/opencode" ]] && copy_skill "${HOME}/.config/opencode/skills"
  [[ -d "${HOME}/.copilot" ]] && copy_skill "${HOME}/.copilot/skills"
fi

echo ""
echo "Done! Next time you ask your agent to draw a diagram, flowchart, or chart,"
echo "it will guide you through setting your Napkin AI API token globally."
