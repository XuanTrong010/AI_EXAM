"""Kiểm tra cấu trúc, Wikilink, metadata cơ bản và JSON Canvas bằng thư viện chuẩn."""

from collections import Counter
from pathlib import Path
import ast
import json
import re


ROOT = Path(__file__).resolve().parents[1]
VAULT = ROOT / "docs"
REQUIRED = {
    "00_Dashboard": "HOME PROGRESS KANBAN",
    "01_Project": "PRD REQUIREMENTS ROADMAP TECH_STACK PROJECT_SCOPE",
    "02_Architecture": "ARCHITECTURE API_CONTRACT DATABASE DATA_FLOW",
    "03_Knowledge": "Computer_Vision YOLO OpenCV MediaPipe Object_Detection Pose_Estimation Action_Recognition FastAPI WebSocket",
    "04_Agents": "CHATGPT CODEX CLAUDE_CODE ANTIGRAVITY COLLABORATION_RULES",
    "05_Tasks": "BACKLOG CURRENT_TASK COMPLETED_TASKS",
    "06_Logs": "CHANGELOG DECISIONS BUGS HANDOFF DAILY_LOG",
    "07_Testing": "TEST_PLAN TEST_CASES TEST_RESULTS EVALUATION",
    "08_Research": "RESEARCH_QUESTIONS RELATED_WORK METHODOLOGY EXPERIMENTS LIMITATIONS",
    "09_Report": "00_Muc_Luc 01_Gioi_Thieu 02_Co_So_Ly_Thuyet 03_Phan_Tich_Thiet_Ke 04_Xay_Dung_He_Thong 05_Thuc_Nghiem_Danh_Gia 06_Ket_Luan 07_Tai_Lieu_Tham_Khao",
    "10_Prompts": "CODEX_PROMPTS CLAUDE_PROMPTS ANTIGRAVITY_PROMPTS CHATGPT_PROMPTS",
    "11_Templates": "TASK_TEMPLATE BUG_TEMPLATE HANDOFF_TEMPLATE RESEARCH_TEMPLATE DECISION_TEMPLATE DAILY_NOTE_TEMPLATE",
}


def validate() -> dict:
    errors: list[str] = []
    for folder, names in REQUIRED.items():
        for name in names.split():
            if not (VAULT / folder / f"{name}.md").is_file():
                errors.append(f"Missing: {folder}/{name}.md")
    for folder in ("ai_engine", "backend", "frontend", "datasets", "tests", "docs"):
        if not (ROOT / folder).is_dir():
            errors.append(f"Missing directory: {folder}")
    for name in ("AGENTS.md", "CLAUDE.md", "README.md", ".gitignore"):
        if not (ROOT / name).is_file():
            errors.append(f"Missing: {name}")
    notes = sorted(VAULT.rglob("*.md"))
    files = notes + sorted(VAULT.rglob("*.canvas"))
    stems = Counter(p.stem for p in files)
    by_name = {p.name for p in files} | {p.stem for p in files}
    link_count = 0
    task_ids = set()
    task_deps = {}
    statuses = Counter()
    linked_notes = set()
    for path in notes:
        content = path.read_text(encoding="utf-8")
        match = re.match(r"\A---\n(.*?)\n---\n", content, re.S)
        if not match:
            errors.append(f"Missing frontmatter: {path.name}")
            continue
        # Bộ kiểm tra trường metadata cơ bản, không thay thế parser YAML tổng quát.
        fields = dict(re.findall(r"^([a-z_]+):\s*(.*)$", match[1], re.M))
        for key in ("title", "type", "status", "created", "updated", "tags"):
            if key not in fields:
                errors.append(f"Missing {key}: {path.name}")
        if fields.get("type") == "task":
            for key in ("id", "owner", "priority", "phase", "dependencies"):
                if key not in fields:
                    errors.append(f"Task missing {key}: {path.name}")
            tid = fields.get("id")
            if tid in task_ids:
                errors.append(f"Duplicate task ID: {tid}")
            task_ids.add(tid)
            if fields.get("status") not in {"todo", "in_progress", "blocked", "done"}:
                errors.append(f"Invalid task status: {path.name}")
            if fields.get("priority") not in {"low", "medium", "high"}:
                errors.append(f"Invalid priority: {path.name}")
            if fields.get("phase") != "0":
                errors.append(f"Unexpected task phase: {path.name}")
            if "  - task\n" not in match[1] + "\n" or "  - phase-0\n" not in match[1] + "\n":
                errors.append(f"Missing task/phase tag: {path.name}")
            try:
                deps = ast.literal_eval(fields.get("dependencies", ""))
                if not isinstance(deps, list) or not all(isinstance(d, str) for d in deps):
                    raise ValueError("dependencies must be a list of strings")
                task_deps[tid] = deps
            except (ValueError, SyntaxError):
                errors.append(f"Invalid dependencies list: {path.name}")
            statuses[fields.get("status")] += 1
        for target in re.findall(r"\[\[([^\]]+)\]\]", content):
            name = target.split("|", 1)[0].split("#", 1)[0]
            if not name:
                continue
            link_count += 1
            linked_notes.add(path.stem)
            linked_notes.add(Path(name).stem)
            if "/" in name:
                valid = (VAULT / name).exists() or (VAULT / (name + ".md")).exists()
            else:
                valid = name in by_name and stems[Path(name).stem] == 1
            if not valid:
                errors.append(f"Broken/ambiguous link: {path.name} -> {name}")
    for tid, deps in task_deps.items():
        for dep in deps:
            if dep not in task_ids or dep == tid:
                errors.append(f"Invalid dependency: {tid} -> {dep}")
    for path in notes:
        if path.stem not in linked_notes:
            errors.append(f"Unlinked note: {path.name}")
    canvas_path = VAULT / "02_Architecture/SYSTEM_ARCHITECTURE.canvas"
    try:
        canvas = json.loads(canvas_path.read_text(encoding="utf-8"))
        nodes = canvas["nodes"]
        edges = canvas["edges"]
        ids = [node["id"] for node in nodes] + [edge["id"] for edge in edges]
        if len(ids) != len(set(ids)):
            errors.append("Duplicate Canvas ID")
        node_ids = {node["id"] for node in nodes}
        for node in nodes:
            if node.get("type") not in {"text", "file", "group", "link"}:
                errors.append("Invalid Canvas node type")
            for key in ("x", "y", "width", "height"):
                if type(node.get(key)) is not int:
                    errors.append(f"Invalid Canvas geometry: {node['id']}/{key}")
            if node.get("width", 0) <= 0 or node.get("height", 0) <= 0:
                errors.append(f"Invalid Canvas size: {node['id']}")
            if node["type"] == "file" and not (VAULT / node["file"]).is_file():
                errors.append(f"Missing Canvas file: {node['file']}")
            if node["type"] == "text" and not isinstance(node.get("text"), str):
                errors.append("Missing Canvas text")
        for edge in edges:
            if edge["fromNode"] not in node_ids or edge["toNode"] not in node_ids:
                errors.append(f"Broken Canvas edge: {edge['id']}")
    except (OSError, ValueError, KeyError, TypeError) as exc:
        errors.append(f"Canvas error: {exc}")
        nodes, edges = [], []
    result = {"notes": len(notes), "wikilinks": link_count, "tasks": len(task_ids), "task_statuses": dict(statuses), "canvas_nodes": len(nodes), "canvas_edges": len(edges), "errors": errors}
    print(json.dumps(result, ensure_ascii=False, indent=2))
    if errors:
        raise SystemExit(1)
    return result


if __name__ == "__main__":
    validate()
