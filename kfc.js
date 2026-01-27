let themeSelect = document.getElementById('theme-select');

themeSelect.addEventListener('change',function(){
localStorage.setItem('theme', themeSelect.value);
if(themeSelect.value === "dark"){
    document.body.style.backgroundColor = "black";
    
}else if(themeSelect.value === "light"){
    document.body.style.backgroundColor = "white";}
});

