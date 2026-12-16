
$(document).ready(function() {
    $('.js-example-basic-single').select2();

    // URL base da API
    const API_URL = 'https://turismo-back-end.vercel.app';

    // Inicialização do mapa
    const map = L.map('map').setView([-5.19422, -45.56029], 6);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Adicionar marcadores no mapa
    function addMarkers(destinations) {
        destinations.forEach(dest => {
            L.marker([dest.latitude, dest.longitude])
                .addTo(map)
                .bindPopup(`<b>${dest.name}</b><br>${dest.region}`)
                .on('click', () => showDetails(dest));
        });
    }

    // Mostrar detalhes do destino
    function showDetails(dest) {
        $.get(`${API_URL}/destinations/${dest.id}`, function(selectedDestination) {

            $('#details').html(`
                <h2 class="text-center">${selectedDestination.name}</h2>

                <div id="carouselExample" class="slick-carousel">
                    ${selectedDestination.photos.map(photo => `
                        <div>
                            <img src="imagens/${photo}"
                                 class="d-block w-100"
                                 alt="Foto de ${selectedDestination.name}">
                        </div>
                    `).join('')}
                </div>

                <p>${selectedDestination.description}</p>

                <p>
                    <strong>Melhor período para visitar:</strong>
                    ${selectedDestination.bestPeriod}
                </p>

                <h3>Atrativos:</h3>
                <ul id="atrativosList"></ul>
            `);

            // Buscar atrativos do destino
            $.get(`${API_URL}/destinations/${selectedDestination.id}/atrativos`,
                function(atrativos) {

                    $('#atrativosList').html(
                        atrativos.map(atrativo => `
                            <li class="atrativo-item">
                                <strong>${atrativo.name}</strong>
                                (${atrativo.type}):
                                ${atrativo.description}.
                                <br>
                                <strong>Dicas:</strong> ${atrativo.tips}
                            </li>
                        `).join('')
                    );
                }
            );

            // Inicializar carrossel
            $('.slick-carousel').slick({
                autoplay: true,
                autoplaySpeed: 1500,
                dots: true
            });
        });
    }

    // Preencher campo de pesquisa
    function populateSelect(destinations) {
        $('#search').empty();
        $('#search').append(new Option('Selecione um destino', ''));

        destinations.forEach(dest => {
            $('#search').append(new Option(dest.name, dest.id));
        });
    }

    // Pesquisa de destinos
    $('#searchButton').on('click', function() {
        const selectedId = $('#search').val();

        if (!selectedId) {
            alert('Selecione um destino!');
            return;
        }

        $.get(`${API_URL}/destinations/${selectedId}`,
            function(selectedDestination) {
                if (selectedDestination) {
                    showDetails(selectedDestination);

                    map.setView(
                        [selectedDestination.latitude, selectedDestination.longitude],
                        14
                    );
                }
            }
        );
    });

    // Carregar destinos ao iniciar
    $.get(`${API_URL}/destinations`, function(destinations) {
        populateSelect(destinations);
        addMarkers(destinations);
    }).fail(function(xhr) {
        console.error('Erro ao carregar destinos:', xhr.responseText);
        alert('Não foi possível carregar os destinos. Verifique a API.');
    });

});
