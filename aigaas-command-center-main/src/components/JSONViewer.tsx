import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

interface JSONViewerProps {
  data: any;
  title?: string;
}

export function JSONViewer({ data, title }: JSONViewerProps) {
  const [expanded, setExpanded] = useState<{ [key: string]: boolean }>({});

  const toggleExpanded = (key: string) => {
    setExpanded((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const renderValue = (value: any, key: string, depth: number = 0): React.ReactNode => {
    if (value === null) {
      return <span className="text-status-error">null</span>;
    }

    if (typeof value === "boolean") {
      return <span className="text-status-success">{String(value)}</span>;
    }

    if (typeof value === "number") {
      return <span className="text-blue-400">{value}</span>;
    }

    if (typeof value === "string") {
      return <span className="text-green-400">"{value}"</span>;
    }

    if (Array.isArray(value)) {
      const isExpanded = expanded[key];
      return (
        <div className="ml-4">
          <button
            onClick={() => toggleExpanded(key)}
            className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
            <span>Array ({value.length})</span>
          </button>
          {isExpanded && (
            <div className="mt-2 ml-4 space-y-1">
              {value.map((item, idx) => (
                <div key={idx} className="text-xs">
                  <span className="text-muted-foreground">[{idx}]:</span>{" "}
                  {renderValue(item, `${key}-${idx}`, depth + 1)}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (typeof value === "object") {
      const isExpanded = expanded[key];
      return (
        <div className="ml-4">
          <button
            onClick={() => toggleExpanded(key)}
            className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
            <span>Object</span>
          </button>
          {isExpanded && (
            <div className="mt-2 ml-4 space-y-1">
              {Object.entries(value).map(([k, v]) => (
                <div key={k} className="text-xs font-mono">
                  <span className="text-purple-400">"{k}"</span>
                  <span className="text-muted-foreground">: </span>
                  {renderValue(v, `${key}-${k}`, depth + 1)}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    return <span>{String(value)}</span>;
  };

  return (
    <div className="bg-muted/50 p-4 rounded-lg overflow-auto max-h-96">
      <div className="text-xs font-mono space-y-1">
        {title && (
          <div className="text-sm font-semibold text-foreground mb-2">{title}</div>
        )}
        {typeof data === "object" && !Array.isArray(data) ? (
          Object.entries(data).map(([key, value]) => (
            <div key={key} className="text-xs font-mono">
              <span className="text-purple-400">"{key}"</span>
              <span className="text-muted-foreground">: </span>
              {renderValue(value, key)}
            </div>
          ))
        ) : (
          <div>{renderValue(data, "root")}</div>
        )}
      </div>
    </div>
  );
}
