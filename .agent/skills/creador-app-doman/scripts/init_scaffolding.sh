// .agent/skills/creador-app-doman/scripts/init_scaffolding.sh
#!/bin/bash
# Script ejecutable para construir la infraestructura inicial de la App

echo "🚀 Iniciando scaffolding de la Aplicación Método Doman..."

# 1. Crear estructura de directorios modulares
mkdir -p src/components/doman
mkdir -p src/hooks/useDomanSession
mkdir -p src/data/categories
mkdir -p src/assets/images

# 2. Crear un archivo de datos base para validar el estado funcional
cat <<EOF > src/data/categories/reading_base.json
{
  "category": "Familia",
  "type": "reading",
  "bits": ["mamá", "papá", "abuelo", "hermana", "bebé"]
}
EOF

echo "✅ Directorios y datos base creados."
echo "✅ El agente ahora puede comenzar a inyectar los componentes React en src/components/doman"