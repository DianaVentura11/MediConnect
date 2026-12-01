
// ==========================================
// MAPA DE HOSPITALES - MEDICONNECT
// SAN LUIS POTOSI
// ==========================================

// Coordenadas de San Luis Potosi
const mapaInicio = L.map('mapa-inicio').setView(
    [22.1565, -100.9855],
    8
);

// Mapa base
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
}).addTo(mapaInicio);


// ==========================================
// ELEMENTOS DEL BUSCADOR
// ==========================================

const buscador = document.getElementById('buscar-hospital');
const resultado = document.getElementById('resultado-hospitales');


// ==========================================
// GRUPO DE MARCADORES
// ==========================================

const grupoHospitales = L.markerClusterGroup();

mapaInicio.addLayer(grupoHospitales);


// ==========================================
// VARIABLES
// ==========================================

let hospitalesSLP = [];


// ==========================================
// ESCAPAR TEXTO HTML
// ==========================================

function escaparHTML(valor) {

    return String(valor || 'No disponible')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');

}


// ==========================================
// MOSTRAR HOSPITALES
// ==========================================

function mostrarHospitales(lista) {

    grupoHospitales.clearLayers();

    const capaHospitales = L.geoJSON(lista, {

        pointToLayer: function(feature, latlng) {

            return L.marker(latlng);

        },

        onEachFeature: function(feature, layer) {

            const hospital = feature.properties;

            const informacion = `
                <div>
                    <strong>${escaparHTML(hospital.nombre)}</strong>
                    <hr>

                    <b>Estado:</b> San Luis Potosí<br>

                    <b>Municipio:</b>
                    ${escaparHTML(hospital.municipio)}<br>

                    <b>Institución:</b>
                    ${escaparHTML(hospital.institucion)}<br>

                    <b>Nivel:</b>
                    ${escaparHTML(hospital.nivel)}<br>

                    <b>CLUES:</b>
                    ${escaparHTML(hospital.clues)}
                </div>
            `;

            layer.bindPopup(informacion);

        }

    });

    grupoHospitales.addLayer(capaHospitales);

    resultado.textContent =
        `${lista.length} establecimientos encontrados`;

}


// ==========================================
// CARGAR GEOJSON
// ==========================================

fetch('/datos/hospitales.geojson')

    .then(respuesta => {

        if (!respuesta.ok) {
            throw new Error('No se pudo cargar el GeoJSON');
        }

        return respuesta.json();

    })

    .then(datos => {

        // FILTRAR SOLO SAN LUIS POTOSI
        hospitalesSLP = datos.features.filter(feature => {

            return feature.properties.entidad === 'SAN LUIS POTOSI';

        });

        // Mostrar todos los hospitales del estado
        mostrarHospitales(hospitalesSLP);

        // Ajustar el mapa a los hospitales
        if (hospitalesSLP.length > 0) {

            const capa = L.geoJSON({
                type: 'FeatureCollection',
                features: hospitalesSLP
            });

            mapaInicio.fitBounds(capa.getBounds(), {
                padding: [10, 10]
            });

        }

        console.log(
            'Hospitales de San Luis Potosí:',
            hospitalesSLP.length
        );

    })

    .catch(error => {

        console.error('Error al cargar hospitales:', error);

        resultado.textContent =
            'No se pudieron cargar los hospitales.';

    });


// ==========================================
// BUSCADOR
// ==========================================

buscador.addEventListener('input', function() {

    const texto = this.value
        .toLowerCase()
        .trim();

    const filtrados = hospitalesSLP.filter(feature => {

        const hospital = feature.properties;

        return (
            (hospital.nombre || '').toLowerCase().includes(texto) ||

            (hospital.municipio || '').toLowerCase().includes(texto) ||

            (hospital.institucion || '').toLowerCase().includes(texto) ||

            (hospital.clues || '').toLowerCase().includes(texto)
        );

    });

    mostrarHospitales(filtrados);

});
