// alert("It works!");

// Event listeners
let authorLinks = document.querySelectorAll(".author-link");
for (authorLink of authorLinks) {
    authorLink.addEventListener("click", getAuthorInfo);
}

async function getAuthorInfo(event) {
    event.preventDefault();
    const myModal = new bootstrap.Modal(document.getElementById('authorModal'));
    myModal.show();
    let authorInfo = document.querySelector("#authorInfo");
    authorInfo.innerHTML = `<p>Loading author information...</p>`;

    try {
        let url = "/api/author/" + this.dataset.authorId;
        let response = await fetch(url);
        let data = await response.json();

        if (!response.ok || !data.length) {
            throw new Error(data.error || 'Unable to load author information.');
        }

        authorInfo.innerHTML = `
                                <div style="display: flex; gap: 20px; align-items: flex-start;">
                                    
                                    <!-- LEFT COLUMN -->
                                    <div style="flex: 1;">
                                    <h1>${data[0].firstName} ${data[0].lastName}</h1>
                                    <p class="mb-1">Born: <b>${formatDate(data[0].dob)}</b></p>
                                    <p class="mb-1">Died: <b>${formatDate(data[0].dod)}</b></p>
                                    <p class="mb-1">Sex: <b>${data[0].sex}</b></p>
                                    <p class="mb-1">Profession: <b>${data[0].profession}</b></p>
                                    <p class="mb-1">Country: <b>${data[0].country}</b></p>
                                    </div>

                                    <!-- RIGHT COLUMN -->
                                    <div>
                                    <img src="${data[0].portrait}" alt="Portrait" width="200">
                                    </div>

                                </div>

                                <!-- FULL WIDTH BIO -->
                                <div style="margin-top: 20px;">
                                    <p>${data[0].biography}</p>
                                </div>
                                `;
    } catch (error) {
        authorInfo.innerHTML = `<p>${error.message}</p>`;
    }

}

function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}
