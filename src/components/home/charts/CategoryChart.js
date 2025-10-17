import React from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, Title } from "chart.js";

// Enregistrer les composants nécessaires
ChartJS.register(ArcElement, Tooltip, Legend, Title);

export default function CategoryChart({ produits }) {
    // 🧮 Regrouper les produits par catégorie
    const categories = {};
    produits?.forEach((p) => {
        const cat = p.catégorie || p.categorie || "Autres";
        categories[cat] = (categories[cat] || 0) + 1;
    });

    const data = {
        labels: Object.keys(categories),
        datasets: [
            {
                label: "Nombre de produits",
                data: Object.values(categories),
                backgroundColor: [
                    "#4BC0C0",
                    "#FF9F40",
                    "#9966FF",
                    "#36A2EB",
                    "#FF6384",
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
                text: "🛒 Répartition des produits par catégorie",
            },
        },
    };

    return (
        <div className="card p-3">
            <div className="card-header flex justify-between items-center mb-3">

                <h5 className="text-lg font-semibold">Produits par catégorie</h5>
            </div>

            <div className="card-body flex items-center justify-center" style={{ height: "400px" }}>
                {produits?.length > 0 ? (
                    <Doughnut data={data} options={options} />
                ) : (
                    <p className="text-center text-gray-400">
                        Aucune donnée de produit disponible.
                    </p>
                )}
            </div>
        </div>
    );
}
