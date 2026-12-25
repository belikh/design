// WAI-ARIA hierarchical explorer (`role="tree"` / `role="treeitem"`) with arrow-key navigation,
// type-ahead, controlled or uncontrolled expansion, selection, count badges, and optional drop-target highlight.
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Icon } from "./Icon.tsx";
import "./styles/treeview.css";

export interface TreeViewNode {
  id: string;
  label: string;
  /** Icon name from @belikh/jupiter-graphics (e.g. "folder", "home", "tag"). */
  icon?: string;
  /** Optional trailing count badge (rendered in mono tabular numerals). */
  count?: number;
  /** Optional metadata slot (e.g. short code or live status). */
  meta?: ReactNode;
  disabled?: boolean;
  children?: TreeViewNode[];
}

export interface TreeViewProps {
  nodes: TreeViewNode[];
  ariaLabel: string;
  selectedId?: string | null;
  onSelect?: (node: TreeViewNode) => void;
  /** Controlled set/array of expanded branch IDs. */
  expandedIds?: ReadonlySet<string> | string[];
  /** Initial expanded branch IDs when uncontrolled. */
  defaultExpandedIds?: string[];
  onToggle?: (id: string, expanded: boolean) => void;
  /** External drop-target node ID highlight (e.g. while dragging an item onto a location). */
  dropTargetId?: string | null;
  /** Enable drag-over / drop handling on tree rows. */
  onDropNode?: (sourceId: string, target: TreeViewNode) => void;
  /** Optional drag data MIME type for reading dropped node IDs. Defaults to "text/plain". */
  dragDataType?: string;
  className?: string;
}

interface VisibleRow {
  node: TreeViewNode;
  depth: number;
  parentId: string | null;
  hasChildren: boolean;
  expanded: boolean;
}

function collectVisible(
  nodes: TreeViewNode[],
  expanded: ReadonlySet<string>,
  depth = 0,
  parentId: string | null = null,
  out: VisibleRow[] = [],
): VisibleRow[] {
  for (const node of nodes) {
    const hasChildren = Boolean(node.children && node.children.length > 0);
    const isExpanded = hasChildren && expanded.has(node.id);
    out.push({ node, depth, parentId, hasChildren, expanded: isExpanded });
    if (isExpanded && node.children) {
      collectVisible(node.children, expanded, depth + 1, node.id, out);
    }
  }
  return out;
}

export function TreeView({
  nodes,
  ariaLabel,
  selectedId = null,
  onSelect,
  expandedIds,
  defaultExpandedIds = [],
  onToggle,
  dropTargetId = null,
  onDropNode,
  dragDataType = "text/plain",
  className,
}: TreeViewProps) {
  const [internalExpanded, setInternalExpanded] = useState<Set<string>>(
    () => new Set(defaultExpandedIds),
  );
  const [focusedId, setFocusedId] = useState<string | null>(selectedId ?? null);
  const [hoverDropId, setHoverDropId] = useState<string | null>(null);
  const treeRef = useRef<HTMLUListElement>(null);
  const typeAheadRef = useRef<{ buffer: string; timer: ReturnType<typeof setTimeout> | null }>({
    buffer: "",
    timer: null,
  });

  const expandedSet = useMemo<ReadonlySet<string>>(() => {
    if (!expandedIds) return internalExpanded;
    return expandedIds instanceof Set ? expandedIds : new Set(expandedIds);
  }, [expandedIds, internalExpanded]);

  const visible = useMemo(() => collectVisible(nodes, expandedSet), [nodes, expandedSet]);

  const activeFocusId = useMemo(() => {
    if (focusedId && visible.some((r) => r.node.id === focusedId)) return focusedId;
    if (selectedId && visible.some((r) => r.node.id === selectedId)) return selectedId;
    return visible[0]?.node.id ?? null;
  }, [focusedId, selectedId, visible]);

  useEffect(() => {
    return () => {
      if (typeAheadRef.current.timer) clearTimeout(typeAheadRef.current.timer);
    };
  }, []);

  const focusItem = useCallback((id: string) => {
    setFocusedId(id);
    requestAnimationFrame(() => {
      const el = treeRef.current?.querySelector<HTMLLIElement>(
        `[role="treeitem"][data-node-id="${CSS.escape(id)}"]`,
      );
      el?.focus();
    });
  }, []);

  const setExpanded = useCallback(
    (id: string, next: boolean) => {
      if (!expandedIds) {
        setInternalExpanded((prev) => {
          const copy = new Set(prev);
          if (next) copy.add(id);
          else copy.delete(id);
          return copy;
        });
      }
      onToggle?.(id, next);
    },
    [expandedIds, onToggle],
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLLIElement>, row: VisibleRow, index: number) => {
      const { node, hasChildren, expanded, parentId } = row;
      switch (e.key) {
        case "ArrowDown": {
          e.preventDefault();
          const next = visible[index + 1];
          if (next) focusItem(next.node.id);
          return;
        }
        case "ArrowUp": {
          e.preventDefault();
          const prev = visible[index - 1];
          if (prev) focusItem(prev.node.id);
          return;
        }
        case "ArrowRight": {
          e.preventDefault();
          if (hasChildren && !expanded) {
            setExpanded(node.id, true);
          } else if (hasChildren && expanded && node.children?.[0]) {
            focusItem(node.children[0].id);
          }
          return;
        }
        case "ArrowLeft": {
          e.preventDefault();
          if (hasChildren && expanded) {
            setExpanded(node.id, false);
          } else if (parentId) {
            focusItem(parentId);
          }
          return;
        }
        case "Home": {
          e.preventDefault();
          if (visible[0]) focusItem(visible[0].node.id);
          return;
        }
        case "End": {
          e.preventDefault();
          const last = visible[visible.length - 1];
          if (last) focusItem(last.node.id);
          return;
        }
        case "Enter":
        case " ": {
          e.preventDefault();
          if (!node.disabled) {
            onSelect?.(node);
            if (hasChildren && e.key === "Enter" && !onSelect) {
              setExpanded(node.id, !expanded);
            }
          }
          return;
        }
        default: {
          if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            const ta = typeAheadRef.current;
            ta.buffer += e.key.toLowerCase();
            if (ta.timer) clearTimeout(ta.timer);
            ta.timer = setTimeout(() => {
              ta.buffer = "";
            }, 500);
            const startIdx = ta.buffer.length === 1 ? index + 1 : index;
            for (let offset = 0; offset < visible.length; offset++) {
              const candidate = visible[(startIdx + offset) % visible.length];
              if (candidate.node.label.toLowerCase().startsWith(ta.buffer)) {
                e.preventDefault();
                focusItem(candidate.node.id);
                return;
              }
            }
          }
        }
      }
    },
    [visible, focusItem, setExpanded, onSelect],
  );

  const renderBranch = (list: TreeViewNode[], depth: number, isRoot: boolean) => (
    <ul
      ref={isRoot ? treeRef : undefined}
      role={isRoot ? "tree" : "group"}
      aria-label={isRoot ? ariaLabel : undefined}
      className={isRoot ? ["jp-tree", className].filter(Boolean).join(" ") : "jp-tree__group"}
    >
      {list.map((node, idx) => {
        const hasChildren = Boolean(node.children && node.children.length > 0);
        const isExpanded = hasChildren && expandedSet.has(node.id);
        const isSelected = selectedId === node.id;
        const isDropTarget = dropTargetId === node.id || hoverDropId === node.id;
        const visibleIdx = visible.findIndex((r) => r.node.id === node.id);
        const rowMeta = visible[visibleIdx];
        const rowStyle = { "--tree-depth": depth } as CSSProperties;

        const handleDragOver = onDropNode
          ? (e: DragEvent<HTMLLIElement>) => {
              e.preventDefault();
              e.stopPropagation();
              if (hoverDropId !== node.id) setHoverDropId(node.id);
            }
          : undefined;

        const handleDragLeave = onDropNode
          ? (e: DragEvent<HTMLLIElement>) => {
              e.stopPropagation();
              if (hoverDropId === node.id) setHoverDropId(null);
            }
          : undefined;

        const handleDrop = onDropNode
          ? (e: DragEvent<HTMLLIElement>) => {
              e.preventDefault();
              e.stopPropagation();
              setHoverDropId(null);
              const sourceId = e.dataTransfer.getData(dragDataType);
              if (sourceId && sourceId !== node.id) onDropNode(sourceId, node);
            }
          : undefined;

        return (
          <li
            key={node.id}
            role="treeitem"
            data-node-id={node.id}
            aria-level={depth + 1}
            aria-setsize={list.length}
            aria-posinset={idx + 1}
            aria-expanded={hasChildren ? isExpanded : undefined}
            aria-selected={isSelected}
            aria-disabled={node.disabled || undefined}
            tabIndex={activeFocusId === node.id ? 0 : -1}
            className={`jp-tree__item${isDropTarget ? " is-drop-target" : ""}`}
            onFocus={(e) => {
              e.stopPropagation();
              setFocusedId(node.id);
            }}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (rowMeta) handleKeyDown(e, rowMeta, visibleIdx);
            }}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div
              className="jp-tree__row"
              style={rowStyle}
              onClick={(e) => {
                e.stopPropagation();
                setFocusedId(node.id);
                if (!node.disabled) onSelect?.(node);
              }}
            >
              {hasChildren ? (
                <span
                  className="jp-tree__toggle"
                  aria-hidden
                  onClick={(e) => {
                    e.stopPropagation();
                    setExpanded(node.id, !isExpanded);
                  }}
                >
                  <Icon name="chevron-right" size={14} />
                </span>
              ) : (
                <span className="jp-tree__spacer" aria-hidden />
              )}
              {node.icon && (
                <span className="jp-tree__icon" aria-hidden>
                  <Icon name={node.icon} size={16} />
                </span>
              )}
              <span className="jp-tree__label">{node.label}</span>
              {node.meta && <span className="jp-tree__meta">{node.meta}</span>}
              {node.count !== undefined && (
                <span className="jp-tree__count" aria-label={`${node.count} items`}>
                  {node.count}
                </span>
              )}
            </div>
            {hasChildren && isExpanded && node.children && renderBranch(node.children, depth + 1, false)}
          </li>
        );
      })}
    </ul>
  );

  return renderBranch(nodes, 0, true);
}
