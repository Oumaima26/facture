import React from "react";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, Title } from "chart.js";

// Enregistrer les composants nécessaires
ChartJS.register(ArcElement, Tooltip, Legend, Title);

export default function StockChart({ stocks }) {
    // 🏢 Regrouper les stocks par dépôt
    const depots = {};
    stocks?.forEach((s) => {
        const depot = s.dépôt || s.depot || "Inconnu";
        depots[depot] =
            (depots[depot] || 0) + parseInt(s.quantité_disponible || s.quantite_disponible || 0);
    });

    const data = {
        labels: Object.keys(depots),
        datasets: [
            {
                label: "Répartition des stocks",
                data: Object.values(depots),
                backgroundColor: [
                    "#36A2EB",
                    "#FF6384",
                    "#FFCE56",
                    "#4BC0C0",
                    "#9966FF",
                    "#A3E635",
                ],
                borderColor: "#fff",
                borderWidth: 2,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: "bottom" },
            title: {
                display: true,
                text: "🏢 Répartition des stocks par dépôt",
            },
        },
    };

    return (
        <div className="card p-3">
            <div className="card-header flex justify-between items-center mb-3">

                <h5 className="text-lg font-semibold">Stocks par dépôt</h5>
            </div>


            <div className="card-body flex items-center justify-center" style={{ height: "400px" }}>
                {stocks?.length > 0 ? (
                    <Pie data={data} options={options} />
                ) : (
                    <p className="text-center text-gray-400">
                        Aucune donnée de stock disponible.
                    </p>
                )}
            </div>
        </div>
    );
}
