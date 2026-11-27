import React from 'react';

interface Switcher9Props {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const Switcher9: React.FC<Switcher9Props> = ({ checked, onChange }) => {
  const handleCheckboxChange = () => {
    onChange(!checked);
  };

  return (
  <label className="relative inline-flex items-center cursor-pointer w-9 h-5">
  <input
    type="checkbox"
    checked={checked}
    onChange={handleCheckboxChange}
    className="sr-only peer"
  />
  <div
    className="w-9 h-5 rounded-full transition-colors duration-300"
    style={{
      background: checked
        ? 'linear-gradient(90deg, #004FFF 0%, #4881FF 100%)'
        : '#d1d5db',
    }}
  />
  <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-all duration-300 flex items-center justify-center text-xs translate-x-0 peer-checked:translate-x-4 peer-checked:bg-white" />
</label>
  );
};

export default Switcher9;
