import { Stage, Layer, Rect, Text, Circle, Arrow, Line} from "react-konva";
import { useState, useRef } from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";


export default function App() {
  const [items, setItems] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selectionRect, setSelectionRect] = useState(null);
const [selectedIds, setSelectedIds] = useState([]);
  const stageRef = useRef(null);
  const selectedItem = items.find((item) => item.id === selectedId);
  const updateItem = (key, value) => {
    setItems(
      items.map((item) =>
        item.id === selectedId ? { ...item, [key]: value } : item
      )
    );
  };

  const saveLayout = () => {
    const dataStr = JSON.stringify(items, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "layout.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const loadLayout = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const loadedItems = JSON.parse(e.target.result);
      setItems(loadedItems);
      setSelectedId(null);
    };
    reader.readAsText(file);
  };

  const addRollerConveyor = () => {
    setItems([
      ...items,
      {
        id: `RCV-${items.length + 1}`,
        type: "roller",
        name: "ローラーコンベア",
        x: 100,
        y: 100,
        width: 300,
        height: 60,
        rotation: 0,
        direction: "右",
        comment: "",
      },
    ]);
  };

  const addChainConveyor = () => {
    setItems([
      ...items,
      {
        id: `CCV-${items.length + 1}`,
        type: "chain",
        name: "チェーンコンベア",
        x: 150,
        y: 180,
        width: 300,
        height: 60,
        rotation: 0,
        direction: "右",
        comment: "",
      },
    ]);
  };

  const addSensor = () => {
  setItems([
    ...items,
    {
      id: `PH-${items.length + 1}`,
      type: "sensor",
      name: "光電センサ",
      sensorType: "光電",
      ioType: "入力",
      x: 200,
      y: 260,
      receiverX: 300,
      receiverY: 260,
      address: "X000",
      comment: "在荷確認",
    },
  ]);
};
const addStackerCrane = () => {
  setItems([
    ...items,
    {
      id: `STK-${items.length + 1}`,
      type: "stacker",
      name: "スタッカークレーン",
      x: 300,
      y: 200,
      width: 80,
      height: 300,
      rotation: 0,
      comment: "",
    },
  ]);
};

const addLifter = () => {
  setItems([
    ...items,
    {
      id: `LFT-${items.length + 1}`,
      type: "lifter",
      name: "リフタ",
      x: 450,
      y: 250,
      width: 100,
      height: 100,
      rotation: 0,
      comment: "",
    },
  ]);
};

const addGateSensor = () => {
  setItems([
    ...items,
    {
      id: `GATE-${items.length + 1}`,
      type: "gateSensor",
      name: "門型荷姿検知",
      x: 500,
      y: 250,
      width: 180,
      height: 160,
      rotation: 0,
      comment: "荷姿検知",
    },
  ]);
};

const exportLayoutImage = () => {
  const uri = stageRef.current.toDataURL({
    pixelRatio: 2,
  });

  const a = document.createElement("a");
  a.href = uri;
  a.download = "物流レイアウト.png";
  a.click();
};

  const moveItem = (id, newX, newY) => {
  const target = items.find((item) => item.id === id);
  if (!target) return;

  const dx = newX - target.x;
  const dy = newY - target.y;

  const moveWithOffset = (item) => {
    if (item.sensorType === "光電") {
      return {
        ...item,
        x: item.x + dx,
        y: item.y + dy,
        receiverX: item.receiverX + dx,
        receiverY: item.receiverY + dy,
      };
    }

    return {
      ...item,
      x: item.x + dx,
      y: item.y + dy,
    };
  };

  if (selectedIds.includes(id)) {
    setItems(
      items.map((item) =>
        selectedIds.includes(item.id) ? moveWithOffset(item) : item
      )
    );
  } else {
    setItems(
      items.map((item) =>
        item.id === id ? moveWithOffset(item) : item
      )
    );
  }
};

  const deleteSelectedItem = () => {
  if (!selectedId) return;

  setItems(items.filter((item) => item.id !== selectedId));
  setSelectedId(null);
};

const exportExcel = () => {
  const exportData = items.map((item) => ({
    ID: item.id,
    種類: item.type,
    名称: item.name || "",
    X座標: Math.round(item.x),
    Y座標: Math.round(item.y),
    長さ: item.width || "",
    幅: item.height || "",
    方向: item.direction || "",
    PLCアドレス: item.address || "",
    コメント: item.comment || "",
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "設備一覧"
  );

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const file = new Blob(
    [excelBuffer],
    {
      type:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }
  );

  saveAs(file, "物流レイアウト.xlsx");
};

const duplicateSelectedItem = () => {
  if (!selectedItem) return;

  const copy = {
    ...selectedItem,

    id: `${selectedItem.id}_COPY_${Date.now()}`,

    x: selectedItem.x + 30,
    y: selectedItem.y + 30,
  };

  setItems([...items, copy]);
};

  return (
    <div style={{ display: "flex", gap: 20 }}>
      <div>
        <h2>物流レイアウトエディタ Ver1.0</h2>

        <button onClick={addRollerConveyor}>ローラーコンベア追加</button>
        <button onClick={addChainConveyor}>チェーンコンベア追加</button>
        <button onClick={addSensor}>センサ追加</button>
        <button onClick={saveLayout}>保存</button>
        <button onClick={exportExcel}> Excel出力</button>
        <button onClick={exportLayoutImage}> レイアウト画像出力</button>
        <button onClick={addStackerCrane}>スタッカークレーン追加</button>
<button onClick={addLifter}>リフタ追加</button>
<button onClick={addGateSensor}>門型荷姿検知追加</button>

        <input type="file" accept=".json" onChange={loadLayout} />

        <Stage
  ref={stageRef}
  width={1000}
  height={650}
  style={{
    border: "1px solid black",
    background: "#f0f0f0",
    marginTop: 10,
  }}
  onMouseDown={(e) => {
  if (!e.evt.shiftKey) return;

  const pos = e.target.getStage().getPointerPosition();

  setSelectionRect({
    x: pos.x,
    y: pos.y,
    width: 0,
    height: 0,
    startX: pos.x,
    startY: pos.y,
  });
}}

onMouseMove={(e) => {
  if (!selectionRect) return;

  const pos = e.target.getStage().getPointerPosition();

  setSelectionRect({
    ...selectionRect,
    x: Math.min(selectionRect.startX, pos.x),
    y: Math.min(selectionRect.startY, pos.y),
    width: Math.abs(pos.x - selectionRect.startX),
    height: Math.abs(pos.y - selectionRect.startY),
  });
}}

onMouseUp={() => {
  if (!selectionRect) return;

  const selected = items.filter((item) => {
    return (
      item.x >= selectionRect.x &&
      item.x <= selectionRect.x + selectionRect.width &&
      item.y >= selectionRect.y &&
      item.y <= selectionRect.y + selectionRect.height
    );
  });

  setSelectedIds(selected.map((item) => item.id));

  if (selected.length > 0) {
    setSelectedId(selected[0].id);
  }

  setSelectionRect(null);
}}
>
          <Layer>
            {items.map((item) =>
              item.type === "sensor" &&
item.sensorType === "光電" ? (
                <>
  <Line
    points={[item.x, item.y, item.receiverX, item.receiverY]}
    stroke="red"
    strokeWidth={2}
    dash={[6, 4]}
  />

  <Circle
    x={item.x}
    y={item.y}
    radius={8}
    fill={selectedId === item.id ? "orange" : "red"}
    stroke="black"
    draggable
    onClick={() => setSelectedId(item.id)}
    onDragEnd={(e) =>
      moveItem(item.id, e.target.x(), e.target.y())
    }
  />

  <Circle
    x={item.receiverX}
    y={item.receiverY}
    radius={8}
    fill="white"
    stroke={
  selectedId === item.id || selectedIds.includes(item.id)
    ? "orange"
    : "red"
}
    strokeWidth={2}
    draggable
    onClick={() => setSelectedId(item.id)}
    onDragEnd={(e) => {
      setItems(
        items.map((sensor) =>
          sensor.id === item.id
            ? {
                ...sensor,
                receiverX: e.target.x(),
                receiverY: e.target.y(),
              }
            : sensor
        )
        
      );
    }}
  />

  <Text x={item.x + 12} y={item.y - 20}  />
  <Text x={item.receiverX + 12} y={item.receiverY - 20}  />
</>
) : item.type === "sensor" ? (

  <>
    <Circle
      x={item.x}
      y={item.y}
      radius={8}
      fill={selectedId === item.id ? "orange" : "red"}
      stroke="black"
      draggable
      onClick={() => setSelectedId(item.id)}
      onDragEnd={(e) =>
        moveItem(item.id, e.target.x(), e.target.y())
      }
    />

    <Text
      x={item.x + 12}
      y={item.y - 20}
      text={item.id}
    />
  </>
) : item.type === "stacker" ? (
  <>
    <Rect
      x={item.x}
      y={item.y}
      width={item.width}
      height={item.height}
      fill="#cccccc"
      opacity={0.5}
      stroke={
  selectedId === item.id || selectedIds.includes(item.id)
    ? "orange"
    : "black"
}
      strokeWidth={selectedId === item.id ? 4 : 2}
      draggable
      rotation={item.rotation || 0}
      onClick={() => setSelectedId(item.id)}
      onDragEnd={(e) => moveItem(item.id, e.target.x(), e.target.y())}
    />

    <Line
  x={item.x}
  y={item.y}
  points={[
    item.width / 2,
    item.height * 0.1,
    item.width / 2,
    item.height * 0.9,
  ]}
  stroke="black"
  strokeWidth={3}
  rotation={item.rotation || 0}
/>

    <Text x={item.x + 10} y={item.y + 10} text={item.id} />
  </>
) : item.type === "lifter" ? (
  <>
    <Rect
      x={item.x}
      y={item.y}
      width={item.width}
      height={item.height}
      fill="#ffe599"
      opacity={0.6}
      stroke={
  selectedId === item.id || selectedIds.includes(item.id)
    ? "orange"
    : "black"
}
      strokeWidth={selectedId === item.id ? 4 : 2}
      draggable
      rotation={item.rotation || 0}
      onClick={() => setSelectedId(item.id)}
      onDragEnd={(e) => moveItem(item.id, e.target.x(), e.target.y())}
    />

    <Arrow
  x={item.x}
  y={item.y}
  points={[
    item.width / 2,
    item.height * 0.8,
    item.width / 2,
    item.height * 0.2,
  ]}
  pointerLength={10}
  pointerWidth={10}
  fill="black"
  stroke="black"
  rotation={item.rotation || 0}
/>

    <Text x={item.x + 10} y={item.y + 10} text={item.id} />
  </>

) : item.type === "gateSensor" ? (
  <>
    <Line
      x={item.x}
      y={item.y}
      points={[
        0, item.height,
        0, 0,
        item.width, 0,
        item.width, item.height,
      ]}
      stroke={selectedId === item.id || selectedIds.includes(item.id) ? "orange" : "black"}
      strokeWidth={selectedId === item.id || selectedIds.includes(item.id) ? 4 : 3}
      draggable
      rotation={item.rotation || 0}
      onClick={() => setSelectedId(item.id)}
      onDragEnd={(e) => moveItem(item.id, e.target.x(), e.target.y())}
    />

    <Line
      x={item.x}
      y={item.y}
      points={[
        item.width / 2,
        20,
        item.width / 2,
        item.height - 10,
      ]}
      stroke="red"
      strokeWidth={2}
      dash={[6, 4]}
      rotation={item.rotation || 0}
    />

    <Text x={item.x + 10} y={item.y - 20} text={item.id} />
  </>
) : (
  <>
                <Rect
                  key={item.id}
                  x={item.x}
                  y={item.y}
                  width={item.width}
                  height={item.height}
                  rotation={item.rotation || 0}
                  fill={item.type === "roller" ? "#d9d9d9" : "#b7d7e8"}
                  opacity={0.5}
                  stroke={
  selectedId === item.id || selectedIds.includes(item.id)
    ? "orange"
    : "black"
}
                  strokeWidth={selectedId === item.id ? 4 : 2}
                  draggable
                  onClick={() => setSelectedId(item.id)}
                  onDragEnd={(e) => moveItem(item.id, e.target.x(), e.target.y())}  
                />
                <Arrow
  x={item.x}
  y={item.y}
  points={[
    item.width * 0.2,
    item.height / 2,
    item.width * 0.8,
    item.height / 2,
  ]}
  pointerLength={10}
  pointerWidth={10}
  fill="black"
  stroke="black"
  rotation={item.rotation || 0}
/>

   {item.direction !== "両方向" && (
  <Arrow
    x={item.x}
    y={item.y}
    points={
      item.direction === "左"
        ? [item.width * 0.8, item.height / 2, item.width * 0.2, item.height / 2]
        : item.direction === "上"
        ? [item.width / 2, item.height * 0.8, item.width / 2, item.height * 0.2]
        : item.direction === "下"
        ? [item.width / 2, item.height * 0.2, item.width / 2, item.height * 0.8]
        : [item.width * 0.2, item.height / 2, item.width * 0.8, item.height / 2]
    }
    pointerLength={10}
    pointerWidth={10}
    fill="black"
    stroke="black"
    rotation={item.rotation || 0}
  />
)}

{item.direction === "両方向" && (
  <>
    <Arrow
      x={item.x}
      y={item.y}
      points={[item.width * 0.2, item.height / 2, item.width * 0.8, item.height / 2]}
      pointerLength={10}
      pointerWidth={10}
      fill="black"
      stroke="black"
      rotation={item.rotation || 0}
    />

    <Arrow
      x={item.x}
      y={item.y}
      points={[item.width * 0.8, item.height / 2, item.width * 0.2, item.height / 2]}
      pointerLength={10}
      pointerWidth={10}
      fill="black"
      stroke="black"
      rotation={item.rotation || 0}
    />
  </>
)}
  </>
)
            )}

            {items.map((item) => (
              <Text
                key={`${item.id}-text`}
                x={item.type === "sensor" ? item.x + 15 : item.x + 10}
                y={item.type === "sensor" ? item.y - 8 : item.y + 20}
                text={item.id}
              />
            ))}
            {selectionRect && (
  <Rect
    x={selectionRect.x}
    y={selectionRect.y}
    width={selectionRect.width}
    height={selectionRect.height}
    fill="rgba(0, 120, 255, 0.2)"
    stroke="blue"
    dash={[4, 4]}
  />
)}
          </Layer>
        </Stage>
      </div>

      <div
        style={{
          width: 300,
          padding: 15,
          border: "1px solid gray",
          marginTop: 65,
          height: "fit-content",
        }}
      >
        <h3>属性編集</h3>

        {selectedItem && (
  <button
    onClick={deleteSelectedItem}
    style={{
      width: "100%",
      marginBottom: 15,
      background: "#ffdddd",
      border: "1px solid red",
      padding: 8,
      cursor: "pointer",
    }}
  >
    選択中の部品を削除
  </button>
)}

        {!selectedItem && <p>部品をクリックしてください</p>}

        {selectedItem && (
          <>
            <div>
              <label>ID</label>
              <input
                value={selectedItem.id}
                onChange={(e) => updateItem("id", e.target.value)}
                style={{ width: "100%", marginBottom: 10 }}
              />
            </div>

            <div>
              <label>名称</label>
              <input
                value={selectedItem.name}
                onChange={(e) => updateItem("name", e.target.value)}
                style={{ width: "100%", marginBottom: 10 }}
              />
            </div>

            <div>
              <label>種類</label>
              <div style={{ marginBottom: 10 }}>{selectedItem.type}</div>
            </div>

            {selectedItem.type !== "sensor" && (
              <>
                <div>
                  <label>長さ</label>
                  <input
                    type="number"
                    value={selectedItem.width}
                    onChange={(e) => updateItem("width", Number(e.target.value))}
                    style={{ width: "100%", marginBottom: 10 }}
                  />
                </div>

                <div>
                  <label>幅</label>
                  <input
                    type="number"
                    value={selectedItem.height}
                    onChange={(e) => updateItem("height", Number(e.target.value))}
                    style={{ width: "100%", marginBottom: 10 }}
                  />
                </div>

                <div>
                  <label>搬送方向</label>
                  <select
                    value={selectedItem.direction}
                    onChange={(e) => updateItem("direction", e.target.value)}
                    style={{ width: "100%", marginBottom: 10 }}
                  >
                    <option value="右">右</option>
                    <option value="左">左</option>
                    <option value="上">上</option>
                    <option value="下">下</option>
                    <option value="両方向">両方向</option>
                  </select>
                </div>
                <div>
  <label>回転</label>
  <div style={{ marginBottom: 10 }}>
    <button
      onClick={() =>
        updateItem("rotation", ((selectedItem.rotation || 0) + 90) % 360)
      }
    >
      90°回転
    </button>

    <button
      onClick={() =>
        updateItem("rotation", ((selectedItem.rotation || 0) + 270) % 360)
      }
    >
      逆回転
    </button>
  </div>
  {selectedItem && (
  <button
    onClick={duplicateSelectedItem}
    style={{
      width: "100%",
      marginBottom: 10,
      background: "#ddffdd",
      border: "1px solid green",
      padding: 8,
      cursor: "pointer",
    }}
  >
    複製
  </button>
)}
</div>
              </>
            )}

            {selectedItem.type === "sensor" && (
              <>
                <div>
                  <label>信号種別</label>
                  <select
                    value={selectedItem.ioType}
                    onChange={(e) => updateItem("ioType", e.target.value)}
                    style={{ width: "100%", marginBottom: 10 }}
                  >
                    <option value="入力">入力</option>
                    <option value="出力">出力</option>
                  </select>
                </div>

                <div>
                  <label>センサ種別</label>
                  <select
                    value={selectedItem.sensorType}
                    onChange={(e) => updateItem("sensorType", e.target.value)}
                    style={{ width: "100%", marginBottom: 10 }}
                  >
                    <option value="光電">光電</option>
                    <option value="近接">近接</option>
                    <option value="リミット">リミット</option>
                    <option value="エリア">エリア</option>
                    <option value="押しボタン">押しボタン</option>
                    <option value="非常停止">非常停止</option>
                  </select>
                </div>

                <div>
                  <label>PLCアドレス</label>
                  <input
                    value={selectedItem.address}
                    onChange={(e) => updateItem("address", e.target.value)}
                    style={{ width: "100%", marginBottom: 10 }}
                  />
                </div>
              </>
            )}

            <div>
              <label>用途・コメント</label>
              <textarea
                value={selectedItem.comment}
                onChange={(e) => updateItem("comment", e.target.value)}
                style={{ width: "100%", height: 80 }}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}