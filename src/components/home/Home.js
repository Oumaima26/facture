import React, { useState, useEffect } from "react";
import TableFacture from "./TableFacture";
import Nbr from "./Nbr";
import Papa from 'papaparse';
import CategoryChart from "./charts/CategoryChart";
import StockChart from "./charts/StockChart";
import SalesChart from "./charts/SalesChart";
import FournisseurVentesChart from "./charts/FournisseurVentesChart";
import logo from "../../images/facture.png"
export default function Home() {
  const [produits, setProduits] = useState([]);
  const [factures, setFactures] = useState([]);
  const [factureDetails, setFactureDetails] = useState([]);
  const [clients, setClients] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const loadCSV = (file, setter) => {
    Papa.parse(`${process.env.PUBLIC_URL}/data/${file}`, {
      download: true,
      header: true,
      complete: (res) => setter(res.data),
    });
  };
  useEffect(() => {
    loadCSV('produits.csv', setProduits);
    loadCSV('factures.csv', setFactures);
    loadCSV('facture_details.csv', setFactureDetails);
    loadCSV('clients.csv', setClients);
    loadCSV('stocks.csv', setStocks);
    loadCSV('fournisseurs.csv', setFournisseurs);
  }, []);

  return (
    <div className="wrapper">

      <div className="iframe-mode" data-widget="iframe"

        data-loading-screen={750}>
        <div className="content-header">
          <div className="container-fluid">
            <div className="row mb-2">
              <div className="col-sm-6">
                <div className="media">
                  <img src={logo} alt="logo" className="img-size-50 mr-3 img-circle" />
                  <div className="media-body">
                    <h1 className="m-0">Dashboard réalisé par Mme Oumaima Kadri, <br/>
                      Matière: Data Visualisation et projet SD, <br/>
                      Encadré par: M. Charfi  </h1>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
        <section className="content">
          <div className="container-fluid">
            <Nbr
              clients={clients}
              produits={produits}
              factures={factures}
              fournisseurs={fournisseurs}
            />

            <div className="row">
              <div className="col-md-7">
                <SalesChart factures={factures} />
                <FournisseurVentesChart
                  produits={produits}
                  facturesDetails={factureDetails}
                />
              </div>
              <div className="col-md-5">
                <CategoryChart produits={produits} />
                <StockChart stocks={stocks} />
              </div>
            </div>

          </div>
        </section>

      </div>

      <TableFacture />

    </div>
  );
}
