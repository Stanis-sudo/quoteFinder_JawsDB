// alert("It works!");

// Event listeners
let authorLinks = document.querySelectorAll("a");
for (authorLink of authorLinks) {
    authorLink.addEventListener("click", getAuthorInfo);
}

async function getAuthorInfo() {
    const myModal = new bootstrap.Modal(document.getElementById('authorModal'));
    myModal.show();
    // alert("Author ID: " + this.id);
    let url = "/api/author/" + this.id;
    let response = await fetch(url);
    let data = await response.json();
    console.log(data);
    let authorInfo = document.querySelector("#authorInfo");
    authorInfo.innerHTML = `<h1>${data[0].firstName} ${data[0].lastName}</h1>
                            <p>Born: ${data[0].dob}</p>
                            <p>Died: ${data[0].dod}</p>
                            <p>Profession: ${data[0].profession}</p>
                            <p>Country: ${data[0].country}</p>
                            <p>Biography: ${data[0].biography}</p>
                            `;
    authorInfo.innerHTML += `<img src="${data[0].portrait}" alt="Portrait" width="200"><br>`;

}