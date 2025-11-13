const inputMonto = document.getElementById("ingreso");
const selectMoneda = document.getElementById("moneda");
const btnBuscar = document.getElementById("enviar");
const square = document.getElementById("square");
const resultadoDiv = document.createElement("div");
square.appendChild(resultadoDiv);

let chart;

btnBuscar.addEventListener("click", () => {
    convertirMoneda();
});

async function convertirMoneda() {
    const monto = Number(inputMonto.value);
    const tipoMoneda = selectMoneda.value;

    if (!monto || monto <= 0) {
        resultadoDiv.innerHTML = "<p style='color:red'>Ingrese un monto válido</p>";
        return;
    }

    if (!tipoMoneda) {
        resultadoDiv.innerHTML = "<p style='color:red'>Seleccione una moneda</p>";
        return;
    }

    try {
        const res = await fetch("https://mindicador.cl/api");
        const data = await res.json();

        let valor;

        switch (tipoMoneda) {
            case "1":
                valor = data.dolar.valor;
                break;
            case "2":
                valor = data.bitcoin.valor;
                break;
            case "3":
                valor = data.euro.valor;
                break;
            default:
                resultadoDiv.innerHTML = "<p style='color:red'>Moneda inválida</p>";
                return;
        }

        const totalConvertido = (monto / valor).toFixed(2);

        resultadoDiv.innerHTML = `
            <h3>Resultado:</h3>
            <p>${monto} CLP = <strong>${totalConvertido}</strong> en la moneda seleccionada</p>
            <canvas id="grafico"></canvas>
        `;

        await mostrarGrafico(tipoMoneda);

    } catch (error) {
        resultadoDiv.innerHTML = `<p style="color:red">Error al obtener datos: ${error}</p>`;
    }
}

async function mostrarGrafico(tipo) {

    let urlMoneda;
    if (tipo == "1") urlMoneda = "https://mindicador.cl/api/dolar";
    if (tipo == "2") urlMoneda = "https://mindicador.cl/api/bitcoin";
    if (tipo == "3") urlMoneda = "https://mindicador.cl/api/euro";

    const res = await fetch(urlMoneda);
    const data = await res.json();
    const ultimos10 = data.serie.slice(0, 10).reverse();
    const labels = ultimos10.map(d => d.fecha.slice(0,10));
    const valores = ultimos10.map(d => d.valor);
    const ctx = document.getElementById("grafico");

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "Últimos 10 días",
                data: valores,
                borderColor: "blue",
                borderWidth: 2
            }]
        }
    });
}