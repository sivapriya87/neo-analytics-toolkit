let dataset = [];
let headers = [];
let numericColumns = [];
let chartInstance = null;

function loadCSV() {

    const file = document.getElementById("csvFile").files[0];

    if (!file) {
        alert("Please select a CSV file");
        return;
    }

    const reader = new FileReader();

    reader.onload = function (e) {

        const text = e.target.result.trim();
        const rows = text.split("\n");

        if (rows.length < 2) {
            alert("CSV file is empty or invalid");
            return;
        }

        headers = rows[0]
            .split(",")
            .map(h => h.trim());

        dataset = rows.slice(1).map(row =>
            row.split(",").map(cell => cell.trim())
        );

        updateDashboard();
        detectNumericColumns();
        analyzeMissingValues();
    };

    reader.readAsText(file);
}

function updateDashboard() {

    document.getElementById("rowsCount").innerText = dataset.length;
    document.getElementById("columnsCount").innerText = headers.length;

    document.getElementById("datasetInfo").innerHTML = `
        <p><b>Rows:</b> ${dataset.length}</p>
        <p><b>Columns:</b> ${headers.length}</p>
        <p><b>Headers:</b> ${headers.join(", ")}</p>
    `;
}

function analyzeMissingValues() {

    let missing = 0;

    dataset.forEach(row => {
        row.forEach(cell => {
            if (cell === "" || cell === null || cell === undefined) {
                missing++;
            }
        });
    });

    document.getElementById("missingCount").innerText = missing;

    document.getElementById("missingResult").innerHTML = `
        <span class="highlight">
            Missing Values Found: ${missing}
        </span>
    `;
}

function detectNumericColumns() {

    numericColumns = [];

    headers.forEach((header, index) => {

        let numeric = true;

        for (let row of dataset) {

            let value = row[index];

            if (value !== "" && isNaN(parseFloat(value))) {
                numeric = false;
                break;
            }
        }

        if (numeric) {
            numericColumns.push(index);
        }
    });

    document.getElementById("numericCount").innerText = numericColumns.length;

    const select = document.getElementById("columnSelect");
    select.innerHTML = "";

    numericColumns.forEach(index => {

        let option = document.createElement("option");

        option.value = index;
        option.textContent = headers[index];

        select.appendChild(option);
    });
}

function generateStatistics() {

    if (numericColumns.length === 0) {
        alert("No numeric columns found");
        return;
    }

    let html = "";

    numericColumns.forEach(index => {

        const values = dataset
            .map(r => parseFloat(r[index]))
            .filter(v => !isNaN(v));

        if (values.length === 0) return;

        const mean = values.reduce((a, b) => a + b, 0) / values.length;

        const sorted = [...values].sort((a, b) => a - b);

        const median = sorted.length % 2 === 0
            ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
            : sorted[Math.floor(sorted.length / 2)];

        const min = Math.min(...values);
        const max = Math.max(...values);

        html += `
        <table border="1">
            <tr><th colspan="2">${headers[index]}</th></tr>
            <tr><td>Mean</td><td>${mean.toFixed(2)}</td></tr>
            <tr><td>Median</td><td>${median.toFixed(2)}</td></tr>
            <tr><td>Minimum</td><td>${min}</td></tr>
            <tr><td>Maximum</td><td>${max}</td></tr>
        </table>
        <br>
        `;
    });

    document.getElementById("statisticsResult").innerHTML = html;
}

function generateChart() {

    const column = parseInt(
        document.getElementById("columnSelect").value
    );

    const values = [];
    const labels = [];

    dataset.forEach((row, i) => {

        const val = parseFloat(row[column]);

        if (!isNaN(val)) {
            values.push(val);
            labels.push("Row " + (i + 1));
        }
    });

    const ctx = document.getElementById("chartCanvas");

    if (chartInstance) {
        chartInstance.destroy();
    }

    chartInstance = new Chart(ctx, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [{
                label: headers[column],
                data: values
            }]
        }
    });
}

function generateInsights() {

    if (numericColumns.length === 0) return;

    let insights = "";

    numericColumns.forEach(index => {

        const values = dataset
            .map(r => parseFloat(r[index]))
            .filter(v => !isNaN(v));

        if (values.length === 0) return;

        const mean = values.reduce((a, b) => a + b, 0) / values.length;

        insights += `
            <p><b>${headers[index]}</b> average value: ${mean.toFixed(2)}</p>
        `;
    });

    insights += `<p class="success">Dataset processed successfully.</p>`;

    document.getElementById("insightsResult").innerHTML = insights;
}

function generateReport() {

    let report = `
        <h3>Dataset Report</h3>
        <p>Total Rows: ${dataset.length}</p>
        <p>Total Columns: ${headers.length}</p>
        <p>Numeric Columns: ${numericColumns.length}</p>
        <p>Missing Values: ${document.getElementById("missingCount").innerText}</p>
        <p>Dataset successfully analyzed.</p>
    `;

    document.getElementById("reportResult").innerHTML = report;
}