document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('main section');
    const uploadForm = document.getElementById('upload-form');
    const postImageInput = document.getElementById('post-image');
    const postCaptionInput = document.getElementById('post-caption');
    const imagePreview = document.getElementById('image-preview');
    const postsContainer = document.getElementById('posts-container');
    const myPostsContainer = document.getElementById('my-posts-container');
    const suggestedTimesList = document.getElementById('suggested-times-list');

    let allPosts = []; // Almacenará todos los posts para el análisis
    const stopWords = new Set([
        "el", "la", "los", "las", "un", "una", "unos", "unas", "y", "o", "pero", "porque", "para", "de", "en", "a", "con", "sin", "por", "sobre", "entre", "hasta", "desde", "durante", "mediante", "según", "versus", "vía", "este", "esta", "estos", "estas", "ese", "esa", "esos", "esas", "aquel", "aquella", "aquellos", "aquellas", "mi", "mis", "tu", "tus", "su", "sus", "nuestro", "nuestra", "nuestros", "nuestras", "vuestro", "vuestra", "vuestros", "vuestras", "mío", "mía", "míos", "mías", "tuyo", "tuya", "tuyos", "tuyas", "suyo", "suya", "suyos", "suyas", "nosotros", "nosotras", "vosotros", "vosotras", "ellos", "ellas", "me", "te", "se", "nos", "os", "le", "les", "lo", "la", "los", "las", "que", "quien", "quienes", "donde", "cuando", "como", "cual", "cuales", "cuanto", "cuanta", "cuantos", "cuantas", "si", "no", "más", "menos", "tan", "tanto", "tanta", "tantos", "tantas", "muy", "muy", "bien", "mal", "casi", "además", "solo", "solo", "aún", "aun", "ya", "todavía", "siempre", "nunca", "jamás", "tal", "vez", "quizá", "quizás", "acaso", "apenas", "pronto", "tarde", "hoy", "ayer", "mañana", "aquí", "allí", "ahí", "cerca", "lejos", "arriba", "abajo", "dentro", "fuera", "antes", "después", "durante", "mientras", "también", "tampoco", "pues", "así", "demasiado", "bastante", "todo", "toda", "todos", "todas", "nada", "nadie", "algo", "alguien", "ningún", "ninguna", "ningunos", "ningunas", "otro", "otra", "otros", "otras", "poco", "poca", "pocos", "pocas", "mucho", "mucha", "muchos", "muchas", "varios", "varias", "cierto", "cierta", "ciertos", "ciertas", "tal", "tales", "cada", "demás", "mismo", "misma", "mismos", "mismas", "propio", "propia", "propios", "propias", "siguiente", "anterior", "primer", "primero", "primera", "primeros", "primeras", "segundo", "segunda", "segundos", "segundas", "tercer", "tercero", "tercera", "terceros", "terceras", "cuarto", "cuarta", "cuartos", "cuartas", "último", "última", "últimos", "últimas"
    ]);

    // --- Funciones de Navegación ---
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = e.target.id.replace('nav-', '') + '-section';
            showSection(targetId);
        });
    });

    function showSection(id) {
        sections.forEach(section => {
            section.classList.remove('active-section');
            section.classList.add('hidden-section');
        });
        document.getElementById(id).classList.remove('hidden-section');
        document.getElementById(id).classList.add('active-section');

        // Si navegamos a la sección de análisis, actualiza los gráficos
        if (id === 'analysis-section') {
            updateAnalysisCharts();
        }
        // Si navegamos a perfil, actualiza mis posts
        if (id === 'profile-section') {
            renderMyPosts();
        }
    }

    // --- Función para renderizar un post de Instagram ---
    function renderInstagramPost(post, container) {
        const postElement = document.createElement('div');
        postElement.classList.add('instagram-post');
        postElement.innerHTML = `
            <div class="post-header">
                <img src="${post.userAvatar}" alt="${post.username}" class="post-avatar">
                <span class="post-username">${post.username}</span>
            </div>
            <img src="${post.imageUrl}" alt="${post.caption}" class="post-image">
            <div class="post-content">
                <div class="post-actions">
                    <div>
                        <span class="icon">❤️</span>
                        <span class="icon">💬</span>
                        <span class="icon">✈️</span>
                    </div>
                    <span class="icon">🔖</span>
                </div>
                <div class="post-likes">A ${post.likes.toLocaleString()} personas les gusta</div>
                <div class="post-caption"><span class="username">${post.username}</span> ${post.caption}</div>
                <div class="post-date">${post.date}</div>
                <div class="comments-section">
                    <h4>Ver ${post.comments.length} comentarios</h4>
                    ${post.comments.map(comment => `
                        <div class="comment">
                            <span class="comment-username">${comment.username}</span>
                            <span class="comment-text">${comment.text}</span>
                        </div>
                    `).join('')}
                    <div class="comment-input-area">
                        <input type="text" placeholder="Añade un comentario..." data-post-id="${post.id}">
                        <button disabled>Publicar</button>
                    </div>
                </div>
            </div>
        `;
        container.prepend(postElement); // Añadir al principio para que los nuevos aparezcan arriba

        // Lógica para habilitar/deshabilitar botón de comentar
        const commentInput = postElement.querySelector('.comment-input-area input');
        const commentButton = postElement.querySelector('.comment-input-area button');

        commentInput.addEventListener('input', () => {
            commentButton.disabled = commentInput.value.trim() === '';
        });

        commentButton.addEventListener('click', () => {
            const newCommentText = commentInput.value.trim();
            if (newCommentText) {
                const newComment = {
                    username: "TuUsuario", // Simula el usuario actual
                    text: newCommentText
                };
                // Añadir el comentario al post en el array allPosts
                const postId = parseInt(commentInput.dataset.postId);
                const targetPost = allPosts.find(p => p.id === postId);
                if (targetPost) {
                    targetPost.comments.push(newComment);
                    // Opcional: Volver a renderizar el post o añadir solo el comentario nuevo
                    // Para este ejemplo simple, no estamos re-renderizando todo el post.
                    // En un caso real, esto enviaría el comentario al backend.
                    alert('Comentario publicado!');
                    commentInput.value = ''; // Limpiar input
                    commentButton.disabled = true; // Deshabilitar botón
                }
            }
        });
    }

    // --- Lógica de Subida de Posts (Simulada) ---
    postImageInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                imagePreview.innerHTML = `<img src="${e.target.result}" alt="Previsualización de imagen">`;
            };
            reader.readAsDataURL(file);
        } else {
            imagePreview.innerHTML = '';
        }
    });

    uploadForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const imageFile = postImageInput.files[0];
        const caption = postCaptionInput.value.trim();

        if (!imageFile || !caption) {
            alert('Por favor, selecciona una imagen y escribe un pie de foto.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const newPost = {
                id: allPosts.length > 0 ? Math.max(...allPosts.map(p => p.id)) + 1 : 1, // ID simple
                username: "TuUsuario",
                userAvatar: "https://via.placeholder.com/32/FF00FF/FFFFFF?text=YO", // Avatar por defecto para usuario
                imageUrl: e.target.result,
                caption: caption,
                likes: Math.floor(Math.random() * 1000) + 50, // Likes aleatorios
                // Formateamos la fecha para incluir el día
                date: new Date().toLocaleString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
                comments: [
                    { username: "Amigo1", text: "¡Qué buena foto! 👍" }
                ]
            };
            allPosts.push(newPost); // Guarda el post para el análisis
            renderInstagramPost(newPost, postsContainer); // Renderiza en el feed

            // Limpiar formulario y previsualización
            uploadForm.reset();
            imagePreview.innerHTML = '';
            alert('Post publicado con éxito!');
            showSection('home-section'); // Vuelve al feed después de publicar
        };
        reader.readAsDataURL(imageFile);
    });

    // --- Renderizar mis propios posts en la sección de perfil ---
    function renderMyPosts() {
        myPostsContainer.innerHTML = ''; // Limpiar antes de renderizar
        const userPosts = allPosts.filter(post => post.username === "TuUsuario"); // Filtrar por el usuario actual
        if (userPosts.length === 0) {
            myPostsContainer.innerHTML = '<p style="text-align: center;">Aún no has publicado nada. ¡Sube tu primer post!</p>';
        } else {
            userPosts.forEach(post => {
                renderInstagramPost(post, myPostsContainer);
            });
        }
    }

    // --- Lógica del Módulo de Análisis ---
    let wordFrequencyChartInstance = null;
    let postFrequencyChartInstance = null;

    function updateAnalysisCharts() {
        if (allPosts.length === 0) {
            document.getElementById('word-frequency-chart-container').innerHTML = '<p style="text-align: center;">No hay posts para analizar. Sube algunos primero.</p>';
            document.getElementById('post-frequency-chart-container').innerHTML = '';
            suggestedTimesList.innerHTML = '';
            if (wordFrequencyChartInstance) wordFrequencyChartInstance.destroy();
            if (postFrequencyChartInstance) postFrequencyChartInstance.destroy();
            return;
        } else {
            // Asegúrate de que los contenedores de canvas estén ahí si se habían reemplazado
            if (!document.getElementById('word-frequency-chart')) {
                document.getElementById('word-frequency-chart-container').innerHTML = '<canvas id="word-frequency-chart"></canvas>';
            }
            if (!document.getElementById('post-frequency-chart')) {
                document.getElementById('post-frequency-chart-container').innerHTML = '<canvas id="post-frequency-chart"></canvas>';
            }
        }

        const captions = allPosts.map(post => post.caption);
        const postDates = allPosts.map(post => new Date(post.date));

        // 1. Análisis de Frecuencia de Palabras
        const wordCounts = {};
        captions.forEach(caption => {
            // Elimina puntuación y convierte a minúsculas
            const words = caption.toLowerCase().match(/\b\w+\b/g) || [];
            words.forEach(word => {
                if (word.length > 2 && !stopWords.has(word)) { // Ignora palabras cortas y stop words
                    wordCounts[word] = (wordCounts[word] || 0) + 1;
                }
            });
        });

        const sortedWords = Object.entries(wordCounts)
                                .sort(([, countA], [, countB]) => countB - countA)
                                .slice(0, 10); // Top 10 palabras

        const wordLabels = sortedWords.map(([word,]) => word);
        const wordData = sortedWords.map(([, count]) => count);

        if (wordFrequencyChartInstance) {
            wordFrequencyChartInstance.destroy(); // Destruye la instancia anterior
        }
        wordFrequencyChartInstance = new Chart(document.getElementById('word-frequency-chart'), {
            type: 'bar',
            data: {
                labels: wordLabels,
                datasets: [{
                    label: 'Frecuencia',
                    data: wordData,
                    backgroundColor: 'rgba(56, 151, 240, 0.6)',
                    borderColor: 'rgba(56, 151, 240, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Frecuencia'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Palabras'
                        }
                    }
                },
                plugins: {
                    title: {
                        display: true,
                        text: 'Top 10 Palabras Más Usadas'
                    },
                    legend: {
                        display: false
                    }
                }
            }
        });

        // 2. Análisis de Frecuencia de Publicaciones por hora del día
        const hourlyCounts = new Array(24).fill(0); // 0-23 horas
        postDates.forEach(date => {
            const hour = date.getHours();
            hourlyCounts[hour]++;
        });

        const hourlyLabels = Array.from({ length: 24 }, (_, i) => `${i}:00`);
        const postFrequencyData = hourlyCounts;

        if (postFrequencyChartInstance) {
            postFrequencyChartInstance.destroy(); // Destruye la instancia anterior
        }
        postFrequencyChartInstance = new Chart(document.getElementById('post-frequency-chart'), {
            type: 'line',
            data: {
                labels: hourlyLabels,
                datasets: [{
                    label: 'Número de Posts',
                    data: postFrequencyData,
                    backgroundColor: 'rgba(255, 99, 132, 0.2)',
                    borderColor: 'rgba(255, 99, 132, 1)',
                    borderWidth: 1,
                    tension: 0.3,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Número de Posts'
                        },
                        ticks: {
                            stepSize: 1
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Hora del Día'
                        }
                    }
                },
                plugins: {
                    title: {
                        display: true,
                        text: 'Frecuencia de Publicaciones por Hora del Día'
                    },
                    legend: {
                        display: false
                    }
                }
            }
        });

        // 3. Sugerencia de Horarios (basada en los horarios más frecuentes)
        suggestedTimesList.innerHTML = '';
        const maxFrequency = Math.max(...hourlyCounts);
        const bestHours = hourlyCounts.map((count, index) => ({ hour: index, count: count }))
                                     .filter(item => item.count === maxFrequency && item.count > 0)
                                     .map(item => `${item.hour}:00 - ${item.hour + 1}:00`);

        if (bestHours.length > 0) {
            bestHours.forEach(time => {
                const li = document.createElement('li');
                li.textContent = time;
                suggestedTimesList.appendChild(li);
            });
        } else {
            const li = document.createElement('li');
            li.textContent = 'Aún no hay suficientes datos para sugerir horarios.';
            suggestedTimesList.appendChild(li);
        }
    }

    // --- Cargar posts de ejemplo al inicio ---
    function loadInitialPosts() {
        // Establecemos una fecha de referencia para las publicaciones
        // Para simular los 10 días de duración, usaremos fechas consecutivas en los posts de ejemplo.
        // Agosto 2025: Hoy es 12 de agosto de 2025.
        const baseDate = new Date(2025, 7, 1); // 1 de agosto de 2025 (Mes es 0-indexado)

        const examplePosts = [
            {
                id: 1,
                username: "ExploradorDelDesierto",
                userAvatar: "https://via.placeholder.com/32/FF7F50/FFFFFF?text=EX",
                imageUrl: "https://images.unsplash.com/photo-1547820102-18ee91008061?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
                caption: "Atardecer mágico en el desierto. El **calor** del día se convierte en la brisa fresca de la noche. ¡Qué aventura tan increíble!",
                likes: 1250,
                // Fecha de publicación: 1 de agosto de 2025, 18:15
                date: new Date(baseDate.getFullYear(), baseDate.getMonth(), 1, 18, 15, 0).toLocaleString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
                comments: [
                    { username: "ViajeroFeliz", text: "¡Impresionante vista! Me encanta el desierto." },
                    { username: "AventuraSiempre", text: "El calor del desierto es algo que hay que experimentar." },
                    { username: "FotografiaNatural", text: "La luz es perfecta en esta foto." }
                ]
            },
            {
                id: 2,
                username: "UrbanJungleNYC",
                userAvatar: "https://via.placeholder.com/32/87CEEB/FFFFFF?text=NY",
                imageUrl: "https://images.unsplash.com/photo-1577717903265-c725553574c8?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
                caption: "Manhattan en pleno verano. El **calor** de la ciudad es intenso, pero la energía es inigualable. ¡Amo Nueva York!",
                likes: 2100,
                // Fecha de publicación: 5 de agosto de 2025, 15:30 (4 días después del primer post)
                date: new Date(baseDate.getFullYear(), baseDate.getMonth(), 5, 15, 30, 0).toLocaleString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
                comments: [
                    { username: "NYCLover", text: "¡Demasiado calor en la ciudad! Pero vale la pena." },
                    { username: "SkylineViews", text: "Esa vista de Manhattan es icónica." },
                    { username: "VeranoUrbano", text: "Necesito un helado gigante ahora mismo. 😂" }
                ]
            },
            {
                id: 3,
                username: "ExploradorDelDesierto",
                userAvatar: "https://via.placeholder.com/32/FF7F50/FFFFFF?text=EX",
                imageUrl: "https://images.unsplash.com/photo-1518177147-be5555627685?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
                caption: "Noches estrelladas en el desierto. La quietud y la inmensidad te hacen sentir tan pequeño. Un lugar de pura magia.",
                likes: 980,
                // Fecha de publicación: 10 de agosto de 2025, 21:00 (5 días después del segundo post, 9 días después del primero)
                date: new Date(baseDate.getFullYear(), baseDate.getMonth(), 10, 21, 0, 0).toLocaleString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
                comments: [
                    { username: "NaturalezaPura", text: "¡Qué maravilla! La noche en el desierto es especial." },
                    { username: "CieloEstrellado", text: "La contaminación lumínica en la ciudad no permite ver esto." },
                    { username: "PazInterior", text: "Qué envidia de tranquilidad." }
                ]
            }
        ];
        allPosts = examplePosts; // Carga los posts de ejemplo en el array
        allPosts.forEach(post => renderInstagramPost(post, postsContainer));
    }

    loadInitialPosts(); // Llama a la función para cargar los posts iniciales
});