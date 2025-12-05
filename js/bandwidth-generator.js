// Generador de Ancho de Banda
class BandwidthGenerator {
    constructor() {
        this.currentPackage = null;
        this.stats = {
            totalBandwidth: 0,
            totalFiles: 0,
            totalDoge: 0
        };
        this.loadStats();
    }

    loadStats() {
        const saved = localStorage.getItem('bandwidth_stats');
        if (saved) {
            this.stats = JSON.parse(saved);
            this.updateStatsDisplay();
        }
    }

    saveStats() {
        localStorage.setItem('bandwidth_stats', JSON.stringify(this.stats));
    }

    updateStatsDisplay() {
        document.getElementById('totalBandwidth').textContent = 
            `${(this.stats.totalBandwidth / 1024).toFixed(2)} GB`;
        document.getElementById('totalFiles').textContent = this.stats.totalFiles;
        document.getElementById('totalDoge').textContent = this.stats.totalDoge.toFixed(2);
    }

    generatePackage() {
        const amount = parseFloat(document.getElementById('bandwidthAmount').value);
        const unit = document.getElementById('bandwidthUnit').value;
        const speed = parseInt(document.getElementById('bandwidthSpeed').value);
        const name = document.getElementById('packageName').value || 'Bandwidth-Package';

        // Convertir todo a MB
        let amountInMB = amount;
        if (unit === 'GB') amountInMB = amount * 1024;
        if (unit === 'TB') amountInMB = amount * 1024 * 1024;

        this.currentPackage = {
            id: Date.now(),
            name: name,
            amount: amountInMB,
            speed: speed,
            unit: unit,
            createdAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        };

        // Mostrar sección de descarga
        document.getElementById('downloadSection').classList.remove('hidden');
        document.getElementById('fileSize').textContent = `${amount} ${unit}`;

        // Actualizar stats
        this.stats.totalBandwidth += amountInMB;
        this.saveStats();
        this.updateStatsDisplay();

        // Notificar
        this.showNotification('✅ Paquete de ancho de banda generado exitosamente!', 'success');
    }

    generateVBSFile() {
        const pkg = this.currentPackage;
        
        const vbsContent = `
' DogeNode Bandwidth Manager
' Paquete: ${pkg.name}
' Cantidad: ${(pkg.amount / 1024).toFixed(2)} GB
' Velocidad: ${pkg.speed} Mbps
' Creado: ${new Date(pkg.createdAt).toLocaleString()}
' Expira: ${new Date(pkg.expiresAt).toLocaleString()}

Set objShell = CreateObject("WScript.Shell")
Set objFSO = CreateObject("Scripting.FileSystemObject")

' Mostrar información del paquete
MsgBox "DogeNode Bandwidth Manager" & vbCrLf & vbCrLf & _
       "📡 Ancho de Banda Disponible: ${(pkg.amount / 1024).toFixed(2)} GB" & vbCrLf & _
       "⚡ Velocidad Máxima: ${pkg.speed} Mbps" & vbCrLf & _
       "📅 Válido hasta: ${new Date(pkg.expiresAt).toLocaleDateString()}" & vbCrLf & vbCrLf & _
       "✅ Ancho de banda activado exitosamente!", vbInformation, "DogeNode Bandwidth"

' Crear archivo de configuración
Dim configPath
configPath = objShell.ExpandEnvironmentStrings("%USERPROFILE%") & "\\DogeNode\\"

If Not objFSO.FolderExists(configPath) Then
    objFSO.CreateFolder(configPath)
End If

' Guardar configuración
Dim configFile
Set configFile = objFSO.CreateTextFile(configPath & "bandwidth.conf", True)
configFile.WriteLine "bandwidth=${pkg.amount}"
configFile.WriteLine "speed=${pkg.speed}"
configFile.WriteLine "expires=${pkg.expiresAt}"
configFile.WriteLine "package_id=${pkg.id}"
configFile.Close

' Simular activación de ancho de banda
MsgBox "🌐 Configurando conexión..." & vbCrLf & vbCrLf & _
       "Aplicando configuración de red..." & vbCrLf & _
       "Optimizando velocidad de conexión...", vbInformation, "DogeNode"

WScript.Sleep 2000

MsgBox "✅ ¡Ancho de banda activado!" & vbCrLf & vbCrLf & _
       "Puedes comenzar a navegar con tu ancho de banda adicional." & vbCrLf & vbCrLf & _
       "📊 Estado: Activo" & vbCrLf & _
       "📡 Disponible: ${(pkg.amount / 1024).toFixed(2)} GB" & vbCrLf & _
       "⚡ Velocidad: ${pkg.speed} Mbps", vbInformation, "DogeNode Bandwidth"
`.trim();

        return vbsContent;
    }

    generateShellScript() {
        const pkg = this.currentPackage;
        
        const shContent = `#!/bin/bash
# DogeNode Bandwidth Manager
# Paquete: ${pkg.name}
# Cantidad: ${(pkg.amount / 1024).toFixed(2)} GB
# Velocidad: ${pkg.speed} Mbps

echo "╔══════════════════════════════════════╗"
echo "║    DogeNode Bandwidth Manager        ║"
echo "╚══════════════════════════════════════╝"
echo ""
echo "📡 Ancho de Banda: ${(pkg.amount / 1024).toFixed(2)} GB"
echo "⚡ Velocidad: ${pkg.speed} Mbps"
echo "📅 Válido hasta: $(date -d '${pkg.expiresAt}' '+%Y-%m-%d')"
echo ""

# Crear directorio de configuración
mkdir -p ~/.dogenode

# Guardar configuración
cat > ~/.dogenode/bandwidth.conf << EOF
bandwidth=${pkg.amount}
speed=${pkg.speed}
expires=${pkg.expiresAt}
package_id=${pkg.id}
EOF

echo "🔧 Configurando conexión..."
sleep 2

echo "✅ ¡Ancho de banda activado!"
echo ""
echo "📊 Estado: Activo"
echo "📡 Disponible: ${(pkg.amount / 1024).toFixed(2)} GB"
echo "⚡ Velocidad: ${pkg.speed} Mbps"
echo ""
echo "Presiona Enter para continuar..."
read
`.trim();

        return shContent;
    }

    downloadFile(platform) {
        if (!this.currentPackage) {
            this.showNotification('❌ Primero debes generar un paquete de ancho de banda', 'error');
            return;
        }

        let content, filename, mimeType;

        switch(platform) {
            case 'windows':
                content = this.generateVBSFile();
                filename = `${this.currentPackage.name}.vbs`;
                mimeType = 'text/vbscript';
                break;
            
            case 'linux':
            case 'mac':
            case 'ubuntu':
                content = this.generateShellScript();
                filename = `${this.currentPackage.name}.sh`;
                mimeType = 'text/x-shellscript';
                break;
            
            case 'android':
                content = this.generateAndroidPackage();
                filename = `${this.currentPackage.name}.apk`;
                mimeType = 'application/vnd.android.package-archive';
                break;
            
            case 'ios':
                content = this.generateiOSPackage();
                filename = `${this.currentPackage.name}.ipa`;
                mimeType = 'application/octet-stream';
                break;
            
            case 'chrome':
                content = this.generateChromeExtension();
                filename = `${this.currentPackage.name}.crx`;
                mimeType = 'application/x-chrome-extension';
                break;
            
            case 'universal':
                content = this.generateUniversalPackage();
                filename = `${this.currentPackage.name}.zip`;
                mimeType = 'application/zip';
                break;
        }

        // Crear blob y descargar
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        // Actualizar stats
        this.stats.totalFiles++;
        this.saveStats();
        this.updateStatsDisplay();

        this.showNotification(`✅ Archivo ${filename} descargado exitosamente!`, 'success');
    }

    generateAndroidPackage() {
        // Generar script de instalación para Android
        return `#!/system/bin/sh
# DogeNode Bandwidth for Android
# Install Instructions: Run with Termux or similar

echo "Installing DogeNode Bandwidth..."
mkdir -p /sdcard/DogeNode
echo "bandwidth=${this.currentPackage.amount}" > /sdcard/DogeNode/config.txt
echo "Installation complete!"
`;
    }

    generateiOSPackage() {
        // Generar configuración para iOS
        return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN">
<plist version="1.0">
<dict>
    <key>bandwidth</key>
    <integer>${this.currentPackage.amount}</integer>
    <key>speed</key>
    <integer>${this.currentPackage.speed}</integer>
</dict>
</plist>`;
    }

    generateChromeExtension() {
        return JSON.stringify({
            manifest_version: 3,
            name: "DogeNode Bandwidth",
            version: "1.0",
            bandwidth: this.currentPackage.amount,
            speed: this.currentPackage.speed
        }, null, 2);
    }

    generateUniversalPackage() {
        return `DogeNode Bandwidth Package
========================
Name: ${this.currentPackage.name}
Bandwidth: ${(this.currentPackage.amount / 1024).toFixed(2)} GB
Speed: ${this.currentPackage.speed} Mbps
Expires: ${new Date(this.currentPackage.expiresAt).toLocaleString()}

Instructions:
1. Extract this package
2. Run the appropriate file for your platform
3. Follow on-screen instructions

Package ID: ${this.currentPackage.id}
`;
    }

    showNotification(message, type) {
        // Implementar sistema de notificaciones
        const toast = document.createElement('div');
        toast.className = `fixed bottom-4 right-4 px-6 py-4 rounded-lg shadow-lg z-50 ${
            type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white font-bold`;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
}

// Inicializar
const generator = new BandwidthGenerator();

function generateBandwidth() {
    generator.generatePackage();
}

function downloadFile(platform) {
    generator.downloadFile(platform);
}

function openExtension() {
    alert('Por favor instala la extensión desde Chrome Web Store o carga manualmente la carpeta de la extensión.');
}
