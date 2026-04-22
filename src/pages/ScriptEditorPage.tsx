import React, { useState } from 'react';
import { FlowTree } from '@/components/script/FlowTree';
import { ScriptEditor } from '@/components/script/ScriptEditor';
import { LinePropertyPanel } from '@/components/script/LinePropertyPanel';
import { ScriptLine } from '@/types/script';

export const ScriptEditorPage: React.FC = () => {
  const [selectedLine, setSelectedLine] = useState<ScriptLine | null>(null);

  const handleSelectLine = (line: ScriptLine) => {
    setSelectedLine(line);
  };

  const handleUpdateLine = (line: ScriptLine) => {
    setSelectedLine(line);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">流程编辑</h1>
        <p className="text-gray-500 mt-1">编辑晚会脚本、台词和流程</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-1">
          <FlowTree />
        </div>
        <div className="col-span-1">
          <ScriptEditor
            onSelectLine={handleSelectLine}
            selectedLineId={selectedLine?.lineId}
          />
        </div>
        <div className="col-span-1">
          <LinePropertyPanel line={selectedLine} onUpdate={handleUpdateLine} />
        </div>
      </div>
    </div>
  );
};
