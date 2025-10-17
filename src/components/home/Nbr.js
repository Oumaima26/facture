import React from 'react';

export default function Nbr({ clients, produits, factures, fournisseurs }) {
    return (
        <div className="row">
            <div className="col-lg-3 col-6">
                <div className="small-box bg-info">
                    <div className="inner">
                        <h3>{clients.length}</h3>
                        <p>Clients</p>
                    </div>
                    <div className="icon">
                        <i className="ion ion-bag" />
                    </div>
                </div>
            </div>
            <div className="col-lg-3 col-6">
                <div className="small-box bg-success">
                    <div className="inner">
                        <h3>{produits.length}</h3>
                        <p>Produits</p>
                    </div>
                    <div className="icon">
                        <i className="ion ion-stats-bars" />
                    </div>
                </div>
            </div>
            <div className="col-lg-3 col-6">
                <div className="small-box bg-warning">
                    <div className="inner">
                        <h3>{factures.length}</h3>
                        <p>Factures</p>
                    </div>
                    <div className="icon">
                        <i className="ion ion-person-add" />
                    </div>
                </div>
            </div>
            <div className="col-lg-3 col-6">
                <div className="small-box bg-danger">
                    <div className="inner">
                        <h3>{fournisseurs.length}</h3>
                        <p>Fournisseurs</p>
                    </div>
                    <div className="icon">
                        <i className="ion ion-pie-graph" />
                    </div>
                </div>
            </div>
        </div>
    );
}
