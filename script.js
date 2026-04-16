class TreeNode {
    constructor(name) {
        this.name = name;
        this.left = null;
        this.right = null;
        this.x = 0;
        this.y = 0;
        // Unique ID for mapping to DOM elements for animations
        this.id = Math.random().toString(36).substr(2, 9);
    }
}

class TreeSimulatorEngine {
    constructor() {
        this.root = null;
        this.delay = 700; // Animation delay ms
        this.isAnimating = false;
    }

    log(msg, type = 'info') {
        const consoleOut = document.getElementById('output-text');
        const icon = type === 'success' ? 'fa-check' : (type === 'error' ? 'fa-times' : 'fa-info-circle');
        consoleOut.innerHTML += `<div class="msg-${type}"><i class="fas ${icon}"></i>  ${msg}</div>`;
        consoleOut.scrollTop = consoleOut.scrollHeight;
    }

    clearLog() {
        document.getElementById('output-text').innerHTML = '';
        this.log('Terminal history cleared.', 'info');
    }

    insertFolder() {
        if (this.isAnimating) return;
        
        const folderName = document.getElementById('folder-name').value.trim();
        const parentName = document.getElementById('parent-name').value.trim();

        if (!folderName) {
            this.log('Error: Folder Name is strictly required.', 'error');
            return;
        }

        // Initialize Root
        if (!this.root) {
            this.root = new TreeNode(folderName);
            this.log(`Root directory instantiated: [/${folderName}]`, 'success');
            this.resetInputs();
            this.render();
            return;
        }

        // Level order insertion if no parent specified
        if (!parentName) {
            let queue = [this.root];
            let inserted = false;
            while(queue.length > 0) {
                let curr = queue.shift();
                if (!curr.left) {
                    curr.left = new TreeNode(folderName);
                    this.log(`Inserted directory '${folderName}' inside '${curr.name}' -> Left Child`, 'success');
                    inserted = true;
                    break;
                } else queue.push(curr.left);

                if (!curr.right) {
                    curr.right = new TreeNode(folderName);
                    this.log(`Inserted directory '${folderName}' inside '${curr.name}' -> Right Child`, 'success');
                    inserted = true;
                    break;
                } else queue.push(curr.right);
            }
        } else {
            // Find specific parent wrapper
            const parentNode = this.findNode(this.root, parentName);
            if (!parentNode) {
                this.log(`Error: Target Parent directory '${parentName}' not found in registry.`, 'error');
                return;
            }
            if (!parentNode.left) {
                parentNode.left = new TreeNode(folderName);
                this.log(`Inserted '${folderName}' inside '${parentName}' (Left Link)`, 'success');
            } else if (!parentNode.right) {
                parentNode.right = new TreeNode(folderName);
                this.log(`Inserted '${folderName}' inside '${parentName}' (Right Link)`, 'success');
            } else {
                this.log(`Constraint Error: '${parentName}' reached maximum node capacity (2 Sub-directories).`, 'error');
                return;
            }
        }

        this.resetInputs();
        this.render();
    }

    deleteFolder() {
        if (this.isAnimating) return;
        
        const folderName = document.getElementById('folder-name').value.trim();
        if (!folderName) {
            this.log('Error: Specify target Folder Name to delete.', 'error');
            return;
        }

        if (this.root && this.root.name === folderName) {
            this.root = null;
            this.log(`System Purify: Deallocated root directory '${folderName}' and entire subtree.`, 'success');
            this.resetInputs();
            this.render();
            return;
        }

        const parent = this.findParent(this.root, folderName);
        if (parent) {
            if (parent.left && parent.left.name === folderName) parent.left = null;
            if (parent.right && parent.right.name === folderName) parent.right = null;
            this.log(`Directory '${folderName}' pruned successfully from the tree.`, 'success');
            this.resetInputs();
            this.render();
        } else {
            this.log(`Lookup Error: Entity '${folderName}' not found.`, 'error');
        }
    }

    resetInputs() {
        document.getElementById('folder-name').value = '';
        document.getElementById('parent-name').value = '';
    }

    findNode(node, name) {
        if (!node) return null;
        if (node.name === name) return node;
        return this.findNode(node.left, name) || this.findNode(node.right, name);
    }

    findParent(node, targetName) {
        if (!node) return null;
        if (node.left && node.left.name === targetName) return node;
        if (node.right && node.right.name === targetName) return node;
        return this.findParent(node.left, targetName) || this.findParent(node.right, targetName);
    }

    async traverse(type) {
        if (this.isAnimating) {
            this.log('Animation in progress. Please wait...', 'warning');
            return;
        }
        if (!this.root) {
            this.log('Fault: Data Structure is entirely empty!', 'error');
            return;
        }
        
        this.clearLog();
        this.log(`Initiating Recursive ${type.toUpperCase()}-ORDER scan...`, 'info');
        this.isAnimating = true;
        this.resetHighlights();

        let result = [];
        if (type === 'pre') await this.preOrder(this.root, result);
        else if (type === 'in') await this.inOrder(this.root, result);
        else if (type === 'post') await this.postOrder(this.root, result);

        this.log(`Compilation Output Array: [ ${result.join(' → ')} ]`, 'success');
        this.isAnimating = false;
        
        setTimeout(() => this.resetHighlights(), 2000);
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async highlightNode(node) {
        const el = document.getElementById(`node-${node.id}`);
        if(el) {
            el.classList.add('highlight');
            this.log(`Node Processed: /${node.name}`, 'info');
            await this.sleep(this.delay);
            el.classList.remove('highlight');
            await this.sleep(200); // Small interval between jumps
        }
    }

    async preOrder(node, res) {
        if (!node) return;
        res.push(node.name);
        await this.highlightNode(node);
        await this.preOrder(node.left, res);
        await this.preOrder(node.right, res);
    }

    async inOrder(node, res) {
        if (!node) return;
        await this.inOrder(node.left, res);
        res.push(node.name);
        await this.highlightNode(node);
        await this.inOrder(node.right, res);
    }

    async postOrder(node, res) {
        if (!node) return;
        await this.postOrder(node.left, res);
        await this.postOrder(node.right, res);
        res.push(node.name);
        await this.highlightNode(node);
    }

    resetHighlights() {
        document.querySelectorAll('.tree-node').forEach(n => n.classList.remove('highlight'));
    }

    // Geometry & Layout Engine
    render() {
        const svg = document.getElementById('tree-svg');
        const container = document.getElementById('tree-nodes');
        svg.innerHTML = '';
        container.innerHTML = '';

        if (!this.root) return;

        const wrapper = document.getElementById('canvas-wrapper');
        // Ensure standard width handling
        const canvasWidth = Math.max(wrapper.clientWidth, 600);
        
        let nodesArray = [];
        
        // Recursive bounds calculation function
        // parameters: node, current_X, current_Y, X_gap, ResultsArray
        this.calcPositions(this.root, canvasWidth / 2, 60, Math.min(canvasWidth / 4, 180), nodesArray);

        let linesHTML = '';
        nodesArray.forEach(item => {
            if (item.node.left) {
                const childPos = nodesArray.find(n => n.node === item.node.left);
                linesHTML += `<line x1="${item.x}" y1="${item.y}" x2="${childPos.x}" y2="${childPos.y}" />`;
            }
            if (item.node.right) {
                const childPos = nodesArray.find(n => n.node === item.node.right);
                linesHTML += `<line x1="${item.x}" y1="${item.y}" x2="${childPos.x}" y2="${childPos.y}" />`;
            }
        });
        svg.innerHTML = linesHTML;

        let nodesHTML = '';
        nodesArray.forEach(item => {
            nodesHTML += `
                <div class="tree-node" id="node-${item.node.id}" style="left: ${item.x}px; top: ${item.y}px;">
                    <i class="fas fa-folder text-accent"></i> <span>${item.node.name}</span>
                </div>
            `;
        });
        container.innerHTML = nodesHTML;
    }

    calcPositions(node, x, y, xOffset, arr) {
        if (!node) return;
        arr.push({node, x, y});
        if (node.left) this.calcPositions(node.left, x - xOffset, y + 90, xOffset / 1.7, arr);
        if (node.right) this.calcPositions(node.right, x + xOffset, y + 90, xOffset / 1.7, arr);
    }
}

// System instantiation
const app = new TreeSimulatorEngine();

// Demo Initial Pre-population
app.root = new TreeNode("system_root");
app.root.left = new TreeNode("users");
app.root.right = new TreeNode("bin");
app.root.left.left = new TreeNode("documents");
app.root.left.right = new TreeNode("downloads");
app.root.right.left = new TreeNode("scripts");

// Event Listeners for UI
window.addEventListener('resize', () => {
    // Re-render layout nicely if window changes
    app.render();
});

document.addEventListener('DOMContentLoaded', () => {
    app.render();

    // Enable quick-insert using Enter Key
    document.getElementById('folder-name').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            app.insertFolder();
        }
    });

    document.getElementById('parent-name').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            app.insertFolder();
        }
    });
});
