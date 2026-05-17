interface PortfolioCardProps {
  symbol: string;
  name: string;
  type: string;
  quantity: number;
}

export default function PortfolioCard({ symbol, name, type, quantity }: PortfolioCardProps) {
  return (
    <div className="bg-gray-800 p-4 rounded-lg flex justify-between items-center border border-gray-700">
      <div>
        <h3 className="font-semibold text-white">{name} <span className="text-gray-400 text-sm">({symbol})</span></h3>
        <p className="text-sm text-gray-500 capitalize">{type}</p>
      </div>
      <div className="text-right">
        <p className="text-white font-medium">{quantity} Units</p>
      </div>
    </div>
  );
}
