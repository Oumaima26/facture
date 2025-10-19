import React, { useState, useEffect, useRef } from 'react';
import Papa from 'papaparse';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FaEye } from 'react-icons/fa';

export default function FactureDataTable() {
    // {produits,factures,factureDetails,clients}
    const [produits, setProduits] = useState([]);
    const [factures, setFactures] = useState([]);
    const [factureDetails, setFactureDetails] = useState([]);
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedFacture, setSelectedFacture] = useState(null);
    const tableRef = useRef(null);
    const dataTableRef = useRef(null);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 813);

    useEffect(() => {
        console.log(window.innerWidth);
        const handleResize = () => setIsMobile(window.innerWidth < 813);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const loadCSV = (file, setter) => {
        Papa.parse(`${process.env.PUBLIC_URL}/data/${file}`, {
            download: true,
            header: true,
            dynamicTyping: true,
            skipEmptyLines: true,
            transformHeader: (header) => header.trim(),
            complete: (res) => {
                const filtered = res.data.filter((r) => Object.values(r).some(v => v !== ''));
                setter(filtered);
                setLoading(false);
            },
            error: (error) => {
                console.error('Error loading CSV:', error);
                setLoading(false);
            }
        });
    };

    useEffect(() => {
        loadCSV('produits.csv', setProduits);
        loadCSV('factures.csv', setFactures);
        loadCSV('facture_details.csv', setFactureDetails);
        loadCSV('clients.csv', setClients);
    }, []);


    useEffect(() => {
        if (!loading && factures.length > 0 && tableRef.current && window.$ && window.$.fn.DataTable) {
            // Wait for DOM to be ready
            setTimeout(() => {
                // Destroy existing DataTable if it exists
                if (dataTableRef.current) {
                    dataTableRef.current.destroy();
                    dataTableRef.current = null;
                }

                // Initialize DataTable
                dataTableRef.current = window.$(tableRef.current).DataTable({
                    responsive: true,
                    lengthChange: true,
                    autoWidth: false,
                    pageLength: 10,
                    dom: 'Bfrtip',
                    buttons: [
                        'copy',
                        {
                            extend: 'csv',
                            charset: 'utf-8',
                            bom: true
                        },
                        {
                            extend: 'excel',
                            charset: 'utf-8'
                        },
                        {
                            extend: 'pdf',
                            charset: 'utf-8'
                        },
                        'print',
                        'colvis'
                    ],
                    language: {
                        search: "Rechercher:",
                        lengthMenu: "Afficher _MENU_ entrées",
                        info: "Affichage de _START_ à _END_ sur _TOTAL_ entrées",
                        infoEmpty: "Affichage de 0 à 0 sur 0 entrées",
                        infoFiltered: "(filtré de _MAX_ entrées au total)",
                        paginate: {
                            first: "Premier",
                            last: "Dernier",
                            next: "Suivant",
                            previous: "Précédent"
                        },
                        emptyTable: "Aucune donnée disponible",
                        zeroRecords: "Aucun enregistrement correspondant trouvé"
                    },
                    order: [[0, 'asc']]
                });

                // Move buttons to card header
                dataTableRef.current.buttons().container().appendTo('#example1_wrapper .col-md-6:eq(0)');
            }, 100);
        }

        return () => {
            // Cleanup DataTable on unmount
            if (dataTableRef.current) {
                dataTableRef.current.destroy();
                dataTableRef.current = null;
            }
        };
    }, [loading, factures]);
    // ✅ Fonctions pour modal et PDF
    const openModal = (facture) => {
        setSelectedFacture(facture);
        setShowModal(true);
    };

    const closeModal = () => {
        setSelectedFacture(null);
        setShowModal(false);
    };

    // ✅ Génération PDF complet avec tableau produits
    const downloadPDF = () => {
        if (!selectedFacture) return;
        const doc = new jsPDF();
        const client = clients.find(c => c.code_client === selectedFacture.code_client);
        const details = factureDetails.filter(d => d.num_facture === selectedFacture.num_facture);

        // Entête facture
        doc.setFontSize(18);
        doc.text("FACTURE", 14, 20);
        doc.setFontSize(12);
        doc.text(`N° Facture: ${selectedFacture.num_facture}`, 14, 30);
        doc.text(`Date: ${selectedFacture.date_facture}`, 14, 36);
        doc.text(`Client: ${client?.nom_complet || selectedFacture.code_client}`, 14, 42);
        doc.text(`Mode Paiement: ${selectedFacture.mode_paiement}`, 14, 48);
        doc.text(`Statut: ${selectedFacture.statut}`, 14, 54);

        // Tableau produits
        const tableData = details.map(d => {
            const prod = produits.find(p => p.code_produit === d.code_produit);
            return [
                prod?.désignation || d.code_produit,
                d.quantité,
                d.prix_unitaire_ht,
                d.montant_ttc
                // d.prix_unitaire_ht.toLocaleString('fr-FR', { minimumFractionDigits: 2 }),
                // d.montant_ttc.toLocaleString('fr-FR', { minimumFractionDigits: 2 })
            ];
        });

        autoTable(doc, {
            startY: 60,
            head: [['Produit', 'Quantité', 'Prix Unitaire', 'Montant TTC']],
            body: tableData,
            theme: 'grid',
            headStyles: { fillColor: [41, 128, 185], textColor: 255 },
            styles: { cellPadding: 2, fontSize: 10 }
        });

        const finalY = doc.lastAutoTable.finalY || 60;
        doc.setFontSize(12);
        doc.text(`Montant total TTC: ${selectedFacture.montant_total_ttc} ${selectedFacture.devise}`, 14, finalY + 10);
        // doc.text(`Montant total TTC: ${selectedFacture.montant_total_ttc.toLocaleString('fr-FR')} ${selectedFacture.devise}`, 14, finalY + 10);

        doc.save(`Facture_${selectedFacture.num_facture}.pdf`);
    };


    const getStatusBadge = (status) => {
        const badges = {
            'Payée': 'success',
            'En attente': 'warning',
            'Impayée': 'danger'
        };
        return badges[status] || 'secondary';
    };

    if (loading) {
        return (
            <div className="content-wrapper" style={{ minHeight: '100vh', marginLeft: 0 }}>
                <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                    <div className="spinner-border text-primary" role="status">
                        <span className="sr-only">Chargement...</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="content-wrapper" style={{ minHeight: '100vh', marginLeft: 0 }}>

            <section className="content">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-12">
                            <div className="card">
                                <div className="card-header">
                                    <h3 className="card-title">Liste des Factures</h3>
                                </div>
                                <div className="card-body">
                                    <table
                                        ref={tableRef}
                                        id="example1"
                                        className="table table-bordered table-striped table-hover"
                                        style={{ width: '100%' }}
                                    >
                                        <thead>
                                            <tr>

                                                {isMobile && <th>Action</th>}
                                                <th>N° Facture</th>
                                                <th>Code Client</th>
                                                <th>Date</th>
                                                <th>Mode Paiement</th>
                                                <th>Statut</th>
                                                <th>Remise (%)</th>
                                                <th>Montant HT</th>
                                                <th>Montant TTC</th>
                                                <th>Devise</th>

                                                {!isMobile && <th>Action</th>}

                                            </tr>
                                        </thead>
                                        <tbody>
                                            {factures.map((facture, index) => {
                                                const client = clients.find(c => c.code_client === facture.code_client);
                                                return (

                                                    <tr key={index}>
                                                        {isMobile ? (
                                                            <>
                                                                <td>
                                                                    <button className="btn btn-info btn-sm" onClick={() => openModal(facture)}>
                                                                        <FaEye />
                                                                    </button>
                                                                </td>
                                                                <td>{facture.num_facture}</td>
                                                                <td>{client?.nom_complet || facture.code_client}</td>
                                                                <td>{facture.date_facture}</td>
                                                                <td>{facture.mode_paiement}</td>
                                                                <td>
                                                                    <span className={`badge bg-${getStatusBadge(facture.statut)}`}>
                                                                        {facture.statut}
                                                                    </span>
                                                                </td>
                                                                <td>{facture['remise_globale_%']}%</td>
                                                                <td>{facture.montant_total_ht?.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                                <td>{facture.montant_total_ttc?.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                                <td>{facture.devise}</td>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <td>{facture.num_facture}</td>
                                                                <td>{client?.nom_complet || facture.code_client}</td>
                                                                <td>{facture.date_facture}</td>
                                                                <td>{facture.mode_paiement}</td>
                                                                <td>
                                                                    <span className={`badge bg-${getStatusBadge(facture.statut)}`}>
                                                                        {facture.statut}
                                                                    </span>
                                                                </td>
                                                                <td>{facture['remise_globale_%']}%</td>
                                                                <td>{facture.montant_total_ht?.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                                <td>{facture.montant_total_ttc?.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                                <td>{facture.devise}</td>
                                                                <td>
                                                                    <button className="btn btn-info btn-sm" onClick={() => openModal(facture)}>
                                                                        <FaEye />
                                                                    </button>
                                                                </td>
                                                            </>
                                                        )}
                                                    </tr>



                                                    // <tr key={index}>
                                                    //     <td>{facture.num_facture}</td>
                                                    //     <td>{client?.nom_complet || facture.code_client}</td>
                                                    //     <td>{facture.date_facture}</td>
                                                    //     <td>{facture.mode_paiement}</td>
                                                    //     <td>
                                                    //         <span className={`badge bg-${getStatusBadge(facture.statut)}`}>
                                                    //             {facture.statut}
                                                    //         </span>
                                                    //     </td>
                                                    //     <td>{facture['remise_globale_%']}%</td>
                                                    //     <td>
                                                    //         {facture.montant_total_ht?.toLocaleString('fr-FR', {
                                                    //             minimumFractionDigits: 2,
                                                    //             maximumFractionDigits: 2
                                                    //         })}
                                                    //     </td>
                                                    //     <td>
                                                    //         {facture.montant_total_ttc?.toLocaleString('fr-FR', {
                                                    //             minimumFractionDigits: 2,
                                                    //             maximumFractionDigits: 2
                                                    //         })}
                                                    //     </td>
                                                    //     <td>{facture.devise}</td>

                                                    //     <td>
                                                    //         <button className="btn btn-info btn-sm " onClick={() => openModal(facture)}>
                                                    //             <FaEye />
                                                    //         </button>
                                                    //     </td>
                                                    // </tr>
                                                )
                                            }


                                            )}
                                        </tbody>
                                        <tfoot>
                                            <tr>

                                                {isMobile && <th>Action</th>}
                                                <th>N° Facture</th>
                                                <th>Code Client</th>
                                                <th>Date</th>
                                                <th>Mode Paiement</th>
                                                <th>Statut</th>
                                                <th>Remise (%)</th>
                                                <th>Montant HT</th>
                                                <th>Montant TTC</th>
                                                <th>Devise</th>

                                                {!isMobile && <th>Action</th>}

                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Modal facture complète */}
{showModal && selectedFacture && (
  <div
    className="modal fade show d-block"
    style={{
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      overflowY: "auto",
      padding: "1rem",
    }}
  >
    <div
      className="modal-dialog modal-dialog-centered modal-fullscreen-sm-down modal-lg"
      style={{ maxWidth: "95%", width: "100%" }}
    >
      <div className="modal-content" style={{ borderRadius: "10px" }}>
        <div className="modal-header flex-wrap">
          <h5 className="modal-title text-truncate">
            Facture {selectedFacture.num_facture}
          </h5>
          <button
            type="button"
            className="btn-close"
            onClick={closeModal}
          ></button>
        </div>

        <div
          className="modal-body"
          style={{
            maxHeight: "75vh",
            overflowY: "auto",
            fontSize: "0.95rem",
          }}
        >
          <div className="row g-2">
            <div className="col-12 col-md-6">
              <p>
                <strong>Client:</strong>{" "}
                {clients.find(
                  (c) => c.code_client === selectedFacture.code_client
                )?.nom_complet || selectedFacture.code_client}
              </p>
              <p>
                <strong>Date:</strong> {selectedFacture.date_facture}
              </p>
              <p>
                <strong>Mode paiement:</strong>{" "}
                {selectedFacture.mode_paiement}
              </p>
            </div>
            <div className="col-12 col-md-6">
              <p>
                <strong>Statut:</strong>{" "}
                <span
                  className={`badge bg-${getStatusBadge(
                    selectedFacture.statut
                  )}`}
                >
                  {selectedFacture.statut}
                </span>
              </p>
              <p>
                <strong>Remise:</strong>{" "}
                {selectedFacture["remise_globale_%"] || 0}%
              </p>
            </div>
          </div>

          <div className="table-responsive mt-3">
            <table className="table table-sm table-bordered align-middle">
              <thead className="table-light text-center">
                <tr>
                  <th>Produit</th>
                  <th>Qté</th>
                  <th>Prix Unitaire</th>
                  <th>Montant TTC</th>
                </tr>
              </thead>
              <tbody>
                {factureDetails
                  .filter((d) => d.num_facture === selectedFacture.num_facture)
                  .map((d, i) => {
                    const prod = produits.find(
                      (p) => p.code_produit === d.code_produit
                    );
                    return (
                      <tr key={i}>
                        <td>{prod?.désignation || d.code_produit}</td>
                        <td className="text-center">{d.quantité}</td>
                        <td className="text-end">
                          {d.prix_unitaire_ht.toLocaleString("fr-FR", {
                            minimumFractionDigits: 2,
                          })}
                        </td>
                        <td className="text-end">
                          {d.montant_ttc.toLocaleString("fr-FR", {
                            minimumFractionDigits: 2,
                          })}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
              <tfoot>
                <tr className="fw-bold">
                  <td colSpan={2}></td>
                  <td className="text-end">Total TTC</td>
                  <td className="text-end">
                    {selectedFacture.montant_total_ttc.toLocaleString("fr-FR")}{" "}
                    {selectedFacture.devise}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div className="modal-footer d-flex flex-wrap justify-content-center gap-2">
          <button className="btn btn-secondary" onClick={closeModal}>
            Fermer
          </button>
          <button className="btn btn-primary" onClick={downloadPDF}>
            Télécharger PDF
          </button>
        </div>
      </div>
    </div>
  </div>
)}

            {/* {showModal && selectedFacture && (
                <div className="modal fade show d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
                    <div className="modal-dialog modal-lg">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Facture {selectedFacture.num_facture}</h5>
                                <button type="button" className="btn-close" onClick={closeModal}></button>
                            </div>
                            <div className="modal-body">
                                <p><strong>Client:</strong> {clients.find(c => c.code_client === selectedFacture.code_client)?.nom_complet}</p>
                                <p><strong>Date:</strong> {selectedFacture.date_facture}</p>
                                <p><strong>Mode paiement:</strong> {selectedFacture.mode_paiement}</p>
                                <p><strong>Statut:</strong> {selectedFacture.statut}</p>
                                <table className="table table-sm table-bordered mt-2">
                                    <thead>
                                        <tr><th>Produit</th><th>Qte</th><th>Prix Unitaire</th><th>Montant TTC</th></tr>
                                    </thead>
                                    <tbody>
                                        {factureDetails.filter(d => d.num_facture === selectedFacture.num_facture).map((d, i) => {
                                            const prod = produits.find(p => p.code_produit === d.code_produit);
                                            return (
                                                <tr key={i}>
                                                    <td>{prod?.désignation || d.code_produit}</td>
                                                    <td>{d.quantité}</td>
                                                    <td>{d.prix_unitaire_ht.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}</td>
                                                    <td>{d.montant_ttc.toLocaleString('fr-FR', { minimumFractionDigits: 2 })}</td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                    <tfoot>
                                        <tr>

                                            <th colSpan={2}></th>

                                            <th >Total TTC</th>
                                            <th>{selectedFacture.montant_total_ttc.toLocaleString('fr-FR')} {selectedFacture.devise}</th>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                            <div className="modal-footer">
                                <button className="btn btn-secondary" onClick={closeModal}>Fermer</button>
                                <button className="btn btn-primary" onClick={downloadPDF}>Télécharger PDF</button>
                            </div>
                        </div>
                    </div>
                </div>
            )} */}
        </div>
    );
}