var mypassword= "1";
var email  = "p.com";

let button  = document.getElementById('button');
let email_user = document.getElementById('email');
let password_user = document.getElementById('password');
let alert_danger = document.getElementById('alert-danger');

button.addEventListener('click', function(){
    console.log(email_user.value);
    console.log(password_user.value); 

    if(mypassword == password_user.value && email_user.value == email){
        
        window.location = "./kfc.html"
        sessionStorage.setItem("loggedin", "true");
    }else {
        alert_danger.classList.remove('d-none')
        email_user.classList.add('is-invalid')
        password_user.classList.add('is-invalid')
        password_user.value = "" 
    }
});