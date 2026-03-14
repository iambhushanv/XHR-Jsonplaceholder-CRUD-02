const cl = console.log;

const spinner = document.getElementById('spinner')
const postForm = document.getElementById('postForm');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');
const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');

const BASE_URL = 'https://jsonplaceholder.typicode.com';

const POSTS_URL = `${BASE_URL}/posts`;
const postContainer = document.getElementById('postContainer')

function snackBar(msg, icon){
    Swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
        })
    }
function createPostsCards(arr){
    let result = '';
    for(let i = arr.length-1; i>=0; i--){
        result += `
            <div class="col-md-4 mb-4" id="${arr[i].id}">
                <div class="card h-100">
                    <div class="card-header">
                        <h3>
                            ${arr[i].title}
                        </h3>
                    </div>
                    <div class="card-body">
                        <p class="m-0">
                        ${arr[i].body} ${arr[i].id}
                        </p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button
                        onclick="onEdit(this)"
                        class="btn btn-sm btn-outline-primary">Edit</button>
                        <button 
                        onclick="onRemove(this)"
                        class="btn btn-sm btn-outline-danger">Remove</button>
                    </div>
                </div>
            </div>
            
        ` 
    } postContainer.innerHTML = result;
   
}

fetchBlogs()

function fetchBlogs(){
    let xhr = new XMLHttpRequest();
    xhr.open("GET", POSTS_URL, true)
    xhr.send()
    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status <= 299){
        let postsArr = JSON.parse(xhr.response)
        cl(postsArr)
            createPostsCards(postsArr)
            
        }else{
            cl(`something went wrong !!!`)
        }
    }
}

function onPostSubmit(eve){
    eve.preventDefault()
    let POST_OBJ = {
        title : titleControl.value, 
        body : bodyControl.value,
        userId : userIdControl.value
       
    }
       cl(POST_OBJ);
        
       spinner.classList.remove('d-none')
       let xhr = new XMLHttpRequest()
       xhr.open("POST", POSTS_URL)
       xhr.send(JSON.stringify(POST_OBJ))
       xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status < 300){
            let res = JSON.parse(xhr.response)
            let col = document.createElement('div')
            col.className = 'col-md-4 mb-4'
            col.id = res.id
            col.innerHTML = `
                <div class="card">
                    <div class="card-header">
                        <h3>
                            ${POST_OBJ.title}
                        </h3>
                    </div>
                    <div class="card-body">
                        <p class="m-0">
                        ${POST_OBJ.body}
                        </p>
                    </div>
                    <div class="card-footer">
                        <button 
                        onclick ="onEdit(this)"
                        class="btn btn-sm btn-outline-primary">Edit</button>
                        <button 
                        onclick="onRemove(this)"
                        class="btn btn-sm btn-outline-danger">Remove</button>
                    </div>
                </div>
            `
            postContainer.prepend(col)
             spinner.classList.add('d-none')
             snackBar(`The new Post with id ${res.id} is added suddessfully !!!`,'success')
        }else{
            snackBar(`Something went wrong`, 'error')
            }
            spinner.classList.add('d-none')
       }

}

function onEdit(ele){
   let EDIT_ID = ele.closest('.col-md-4').id
    cl(EDIT_ID)
    localStorage.setItem('EDIT_ID', EDIT_ID)
    let EDIT_URL = `${BASE_URL}/posts/${EDIT_ID}`
    spinner.classList.remove('d-none')
    let xhr = new XMLHttpRequest()
    xhr.open("GET", EDIT_URL)
    xhr.send()
    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status < 300){
            let POST_OBJ = JSON.parse(xhr.response)
            titleControl.value = POST_OBJ.title
            bodyControl.value = POST_OBJ.body
            userIdControl.value = POST_OBJ.userId
            addPostBtn.classList.add('d-none')
            updatePostBtn.classList.remove('d-none')
            spinner.classList.add('d-none')
            snackBar(`The post with id${EDIT_ID} is patched successfully !!!`, 'success')
        }else{
            spinner.classList.add('d-none')
            snackBar(`Something went wrong`, 'error')
        }
    }
}

function onPostUpdate (){
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    localStorage.removeItem('EDIT_ID')
    let UPDATE_OBJ = {
        title : titleControl.value,
        body : bodyControl.value,
        userId : userIdControl.value,
        id : UPDATE_ID
    }
    cl(UPDATE_OBJ)
    let UPDATE_URL = `${BASE_URL}/posts/${UPDATE_ID}`
    // spinner.classList.remove('d-none')
    let xhr = new XMLHttpRequest()
    xhr.open("PATCH", UPDATE_URL)
    xhr.send(JSON.stringify(UPDATE_OBJ))
    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status < 300){
            let res = JSON.parse(xhr.response)
            cl(res)
            postForm.reset()
            let col = document.getElementById(UPDATE_ID)
            cl(col)
            let h3 = col.querySelector('.card-header h3')
            let p = col.querySelector('.card-body p')
            h3.innerText = UPDATE_OBJ.title
            p.innerText = UPDATE_OBJ.body
            updatePostBtn.classList.add('d-none')
            addPostBtn.classList.remove('d-none')
            spinner.classList.add('d-none')
            snackBar(`The post with Id ${UPDATE_ID}, is updated successfully !!!`, 'success')

        }else{
             spinner.classList.add('d-none')
             snackBar(`Something went wrong !!!`, 'error')
        }
    }
    
}
function onRemove(eve){
   
Swal.fire({
  title: "Are you sure, you want to remove this post ?",
  showCancelButton: true,
  confirmButtonText: "Remove",
 
}).then((result) => {
    cl(result)
  if (result.isConfirmed) {
   let REMOVE_ID = eve.closest('.col-md-4').id
    cl(REMOVE_ID)
    let REMOVE_URL = `${BASE_URL}/posts/${REMOVE_ID}`
    spinner.classList.remove('d-none')
    let xhr = new XMLHttpRequest()
    xhr.open("DELETE", REMOVE_URL)
    xhr.send()
    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status < 300){
            let res = xhr.response
            eve.closest('.col-md-4').remove()
            spinner.classList.add('d-none')
            snackBar(`The post with id ${REMOVE_ID}, is deleted successfully`, 'success')
        }else{
            spinner.classList.add('d-none')
            snackBar(`Something went wrong !!!`, 'error')
        }
    }
  } 
  
});
    
}
postForm.addEventListener("submit", onPostSubmit)
updatePostBtn.addEventListener("click", onPostUpdate)






































