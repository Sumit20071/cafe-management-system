let cart = JSON.parse(localStorage.getItem("cart")) || [];


// Add To Cart

function addCart(name, price){

    cart.push({
        name:name,
        price:price
    });


    localStorage.setItem(
        "cart",
        JSON.stringify(cart)
    );


    showCart();

}





// Show Cart

function showCart(){


    let cartItems = document.getElementById("cart-items");

    let cartCount = document.getElementById("cart-count");

    let total = document.getElementById("total");



    if(!cartItems){
        return;
    }



    cartItems.innerHTML="";


    let sum = 0;



    cart.forEach((item,index)=>{


        cartItems.innerHTML += `

        <div class="cart-item">

        ${item.name} - ₹${item.price}

        <button onclick="removeCart(${index})">
        Remove
        </button>

        </div>

        `;


        sum += item.price;


    });



    cartCount.innerHTML = cart.length;

    total.innerHTML = sum;



    if(cart.length==0){

        cartItems.innerHTML="Cart Empty";

    }


}





// Remove Item

function removeCart(index){


    cart.splice(index,1);


    localStorage.setItem(
        "cart",
        JSON.stringify(cart)
    );


    showCart();


}






// Go To Order Page

function goOrder(){


    if(cart.length==0){

        alert("Cart empty hai");

        return;

    }


    window.location.href="order.html";


}





// Category Filter

function filterFood(category){


    let cards=document.querySelectorAll(".card");



    cards.forEach(card=>{


        if(category=="All"){

            card.style.display="block";

        }

        else if(card.dataset.category==category){

            card.style.display="block";

        }

        else{

            card.style.display="none";

        }


    });


}





// Search

let search=document.getElementById("search");


if(search){


search.addEventListener("keyup",function(){


    let value=this.value.toLowerCase();



    let cards=document.querySelectorAll(".card");



    cards.forEach(card=>{


        let name=card.innerText.toLowerCase();



        if(name.includes(value)){

            card.style.display="block";

        }

        else{

            card.style.display="none";

        }


    });



});


}




// Page load par cart dikhana

showCart();