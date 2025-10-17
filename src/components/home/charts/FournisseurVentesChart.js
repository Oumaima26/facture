import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function FournisseurVentesChart({ produits, facturesDetails }) {
  // Vérification sécurité
  if (!produits || !facturesDetails) {
    return <p className="text-center text-gray-400">Chargement des données...</p>;
  }

  // 1️⃣ Création d’un mapping code_produit → fournisseur
  const produitToFournisseur = {};
  produits.forEach((p) => {
    produitToFournisseur[p.code_produit] = p.fournisseur;
  });

  // 2️⃣ Calcul de la somme des montants TTC par fournisseur
  const ventesParFournisseur = {};
  facturesDetails.forEach((d) => {
    const fournisseur = produitToFournisseur[d.code_produit] || "Inconnu";
    ventesParFournisseur[fournisseur] =
      (ventesParFournisseur[fournisseur] || 0) + parseFloat(d.montant_ttc || 0);
  });

  // 3️⃣ Préparer les données pour Chart.js
  const labels = Object.keys(ventesParFournisseur);
  const values = Object.values(ventesParFournisseur);

  const data = {
    labels,
    datasets: [
      {
        label: "Montant total des ventes (TND)",
        data: values,
        backgroundColor: "rgba(54, 162, 235, 0.6)",
        borderColor: "rgba(54, 162, 235, 1)",
        borderWidth: 1,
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
        text: "💼 Ventes totales par fournisseur",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: { display: true, text: "Montant (TND)" },
      },
      x: {
        title: { display: true, text: "Fournisseurs" },
      },
    },
  };

  // 4️⃣ Rendu du graphique
  return (
    <div className="card p-3">
      <div className="card-header flex justify-between items-center mb-3">
        <h5 className="text-lg font-semibold">🏆 Fournisseur majoritaire</h5>
      </div>

      <div
        className="card-body flex items-center justify-center"
        style={{ height: "400px" }}
      >
        {labels.length > 0 ? (
          <div style={{ width: "90%", height: "100%" }}>
            <Bar data={data} options={options} />
          </div>
        ) : (
          <p className="text-center text-gray-400">
            Aucune donnée de vente disponible.
          </p>
        )}
      </div>
    </div>
  );
}
