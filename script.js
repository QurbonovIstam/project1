const runButton = document.getElementById("runButton");
const graphInput = document.getElementById("graphInput");
const sourceInput = document.getElementById("source");
const sinkInput = document.getElementById("sink");
const maxFlowOutput = document.getElementById("maxFlow");
const logOutput = document.getElementById("logOutput");

const canvas = document.getElementById("graphCanvas");
const ctx = canvas.getContext("2d");

let currentEdges = [];
let highlightedPath = [];

runButton.addEventListener("click", () => {

    logOutput.innerHTML = "";

    highlightedPath = [];

    const edges = parseInput(graphInput.value);

    currentEdges = edges;

    drawGraph(edges);

    const source = parseInt(sourceInput.value);
    const sink = parseInt(sinkInput.value);

    const result = edmondsKarp(edges, source, sink);

    maxFlowOutput.textContent = result.maxFlow;
});

function parseInput(text) {

    const lines = text.trim().split("\n");

    const edges = [];

    for (const line of lines) {

        const [from, to, capacity] =
            line.trim().split(" ").map(Number);

        edges.push({
            from,
            to,
            capacity
        });
    }

    return edges;
}

function buildGraph(edges) {

    const graph = {};

    for (const edge of edges) {

        if (!graph[edge.from]) {
            graph[edge.from] = {};
        }

        if (!graph[edge.to]) {
            graph[edge.to] = {};
        }

        graph[edge.from][edge.to] = edge.capacity;

        if (!graph[edge.to][edge.from]) {
            graph[edge.to][edge.from] = 0;
        }
    }

    return graph;
}

function bfs(graph, source, sink, parent) {

    const visited = new Set();

    const queue = [];

    queue.push(source);

    visited.add(source);

    while (queue.length > 0) {

        const current = queue.shift();

        for (const neighbor in graph[current]) {

            const capacity = graph[current][neighbor];

            if (
                !visited.has(Number(neighbor))
                && capacity > 0
            ) {

                visited.add(Number(neighbor));

                parent[neighbor] = current;

                queue.push(Number(neighbor));

                if (Number(neighbor) === sink) {
                    return true;
                }
            }
        }
    }

    return false;
}

function edmondsKarp(edges, source, sink) {

    const graph = buildGraph(edges);

    const parent = {};

    let maxFlow = 0;

    while (bfs(graph, source, sink, parent)) {

        let pathFlow = Infinity;

        let current = sink;

        const path = [];

        while (current != source) {

            const prev = parent[current];

            pathFlow = Math.min(
                pathFlow,
                graph[prev][current]
            );

            path.push(`${prev} → ${current}`);

            current = prev;
        }

        path.reverse();

        highlightedPath = [];

        current = sink;

        while (current != source) {

            const prev = parent[current];

            highlightedPath.push({
                from: prev,
                to: current
            });

            current = prev;
        }

        drawGraph(currentEdges);

        addLog(
            `Найден путь: ${path.join(" | ")}`
        );

        addLog(
            `Минимальная пропускная способность: ${pathFlow}`
        );

        current = sink;

        while (current != source) {

            const prev = parent[current];

            graph[prev][current] -= pathFlow;

            graph[current][prev] += pathFlow;

            current = prev;
        }

        maxFlow += pathFlow;

        addLog(
            `Текущий max flow: ${maxFlow}`
        );
    }

    addLog("Алгоритм завершён.");

    return {
        maxFlow
    };
}

function addLog(text) {

    const div = document.createElement("div");

    div.classList.add("log-step");

    div.textContent = text;

    logOutput.appendChild(div);
}

function drawGraph(edges) {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const vertices = new Set();

    edges.forEach(edge => {
        vertices.add(edge.from);
        vertices.add(edge.to);
    });

    const vertexArray = [...vertices];

    const positions = {};

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    const radius = 220;

    vertexArray.forEach((vertex, index) => {

        const angle =
            (2 * Math.PI * index) / vertexArray.length;

        positions[vertex] = {
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle)
        };
    });

    drawEdges(edges, positions);

    drawVertices(vertexArray, positions);
}

function drawVertices(vertices, positions) {

    vertices.forEach(vertex => {

        const pos = positions[vertex];

        ctx.beginPath();

        ctx.arc(pos.x, pos.y, 28, 0, Math.PI * 2);

        ctx.fillStyle = "#38bdf8";

        ctx.fill();

        ctx.strokeStyle = "white";

        ctx.lineWidth = 2;

        ctx.stroke();

        ctx.fillStyle = "black";

        ctx.font = "20px Arial";

        ctx.textAlign = "center";

        ctx.textBaseline = "middle";

        ctx.fillText(vertex, pos.x, pos.y);
    });
}

function drawEdges(edges, positions) {

    edges.forEach(edge => {

        const from = positions[edge.from];
        const to = positions[edge.to];

        let isHighlighted = false;

        for (const pathEdge of highlightedPath) {

            if (
                pathEdge.from == edge.from &&
                pathEdge.to == edge.to
            ) {
                isHighlighted = true;
                break;
            }
        }

        ctx.beginPath();

        ctx.moveTo(from.x, from.y);

        ctx.lineTo(to.x, to.y);

        ctx.strokeStyle =
            isHighlighted ? "#ef4444" : "white";

        ctx.lineWidth =
            isHighlighted ? 5 : 2;

        ctx.stroke();

        drawArrow(from, to);

        const midX = (from.x + to.x) / 2;
        const midY = (from.y + to.y) / 2;

        ctx.fillStyle =
            isHighlighted ? "#ef4444" : "#4ade80";

        ctx.font = "18px Arial";

        ctx.fillText(
            edge.capacity,
            midX,
            midY
        );
    });
}

function drawArrow(from, to) {

    const headLength = 12;

    const angle = Math.atan2(
        to.y - from.y,
        to.x - from.x
    );

    const arrowX =
        to.x - 28 * Math.cos(angle);

    const arrowY =
        to.y - 28 * Math.sin(angle);

    ctx.beginPath();

    ctx.moveTo(arrowX, arrowY);

    ctx.lineTo(
        arrowX - headLength * Math.cos(angle - Math.PI / 6),
        arrowY - headLength * Math.sin(angle - Math.PI / 6)
    );

    ctx.lineTo(
        arrowX - headLength * Math.cos(angle + Math.PI / 6),
        arrowY - headLength * Math.sin(angle + Math.PI / 6)
    );

    ctx.closePath();

    ctx.fillStyle = "white";

    ctx.fill();
}