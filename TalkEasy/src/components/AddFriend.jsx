import { useState } from "react";

const AddFriend = ({ onAdd }) => {
  const [receiverName, setReceiverName] = useState('');

  const handleAdd = () => {
    if (receiverName.trim() !== '') {
      onAdd(receiverName.trim());
      setReceiverName('');
    }
  };

  return (
    <div style={{display: "flex", flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%'}}>
      <input
        type="text"
        placeholder="Enter receiver ID"
        value={receiverName}
        onChange={(e) => setReceiverName(e.target.value)}
        style={{ marginBottom: 5 }}
      />
      <button onClick={handleAdd} style={{}}>
        Add 
      </button>
    </div>
  );
};

export default AddFriend;
