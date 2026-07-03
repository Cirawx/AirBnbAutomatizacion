# Workflows de n8n para Automatización de Airbnb

En esta carpeta encontrarás los diseños de flujos para n8n que conectan Airbnb, Supabase y WhatsApp (Evolution API).

## 🛠️ Flujos Clave

### 1. Sincronización de Calendarios iCal (`ical-sync.json`)
* **Trigger:** Programado cada 1 hora (Cron Node).
* **Acción:**
  * Realiza una petición HTTP GET a la URL de iCal de cada propiedad (almacenada en la tabla `properties`).
  * Pasa el archivo `.ics` por el nodo **iCal** de n8n para extraer los eventos.
  * Por cada evento (que representa una reserva bloqueada), busca si ya existe en la tabla `reservations`.
  * Si no existe, la crea con estado `confirmed`. Si ya pasó la fecha, cambia a `checked_out`.

### 2. Parseo de Correos de Confirmación (`email-parser.json`)
* **Trigger:** Nodo **Gmail** o **Email Read (IMAP)** que escucha correos nuevos recibidos desde `noreply@airbnb.com` con el asunto "Reserva confirmada".
* **Acción:**
  * Extrae el cuerpo del mensaje en texto plano.
  * Utiliza un nodo **Regex** o **Code** (JavaScript) para extraer:
    * ID de Reserva (ej: `HM\w{8}`)
    * Nombre del Huésped.
    * Fechas de Check-in y Check-out.
    * Precio Total y número de huéspedes.
  * Realiza un Upsert en la tabla `reservations` de Supabase usando el ID de reserva como clave primaria.

### 3. Chatbot y Notificaciones de WhatsApp (`whatsapp-bot.json`)
* **Trigger:** **Webhook** de n8n que recibe eventos `messages.upsert` de la **Evolution API**.
* **Acción:**
  1. **Filtrar:** Asegurar que sea un mensaje de texto entrante y no de un grupo o enviado por el propio bot.
  2. **Obtener Huésped:** Buscar el número de teléfono del remitente en la tabla `reservations` para ver si tiene una reserva activa o próxima (donde hoy esté entre `check_in - 2 días` y `check_out + 1 día`).
  3. **Identificar Intención (FAQ):**
     * Si el mensaje contiene palabras como "wifi", "clave", "estacionamiento", buscar en la tabla `faq_responses` la fila correspondiente al `property_id` de la reserva y la `keyword` consultada.
     * Si existe, responder usando el nodo HTTP de Evolution API con el texto de respuesta.
     * Si no existe o no tiene reserva activa, responder con un mensaje de bienvenida general y un menú de opciones.
  4. **Registrar Conversación:** Guardar el mensaje en la tabla `chat_logs`.
