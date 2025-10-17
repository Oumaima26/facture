import React, { useState } from "react";
import { Bar } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
} from "chart.js";

// Enregistrer les composants nécessaires
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

export default function SalesChart({ factures }) {

    // 🧾 Calcul du total mensuel des factures
    const months = {};
    factures?.forEach(f => {
        const mois = new Date(f.date_facture).toLocaleString('fr-FR', { month: 'short' });
        months[mois] = (months[mois] || 0) + parseFloat(f.montant_total_ttc || 0);
    });

    const labels = Object.keys(months);
    const values = Object.values(months);

    const data = {
        labels,
        datasets: [
            {
                label: "Montant total TTC (TND)",
                data: values,
                backgroundColor: [
                    "rgba(5,152,98,0.6)",
                    "rgba(54,162,235,0.6)",
                    "rgba(255,206,86,0.6)",
                    "rgba(255,99,132,0.6)",
                    "rgba(153,102,255,0.6)",
                    "rgba(255,159,64,0.6)"
                ],
                borderColor: [
                    "rgba(5,152,98,1)",
                    "rgba(54,162,235,1)",
                    "rgba(255,206,86,1)",
                    "rgba(255,99,132,1)",
                    "rgba(153,102,255,1)",
                    "rgba(255,159,64,1)"
                ],
                borderWidth: 1,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: true,
                position: "bottom",
            },
            title: {
                display: true,
                text: "📊 Ventes mensuelles (Factures TTC)",
            },
        },
        scales: {
            y: {
                beginAtZero: true,
            },
        },
    };

    return (
        <div className="card p-3">
            <div className="card-header flex justify-between items-center mb-3">

                <h5 className="text-lg font-semibold">Ventes mensuelles</h5>
            </div>

            <div className="card-body flex items-center justify-center" style={{ height: "400px" }}>
                {factures?.length > 0 ? (
                    <Bar data={data} options={options} />

                ) : (
                    <p className="text-center text-gray-400">Aucune donnée de facture disponible.</p>
                )}
            </div>
        </div>
    );
}
