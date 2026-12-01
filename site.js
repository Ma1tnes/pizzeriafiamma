document.addEventListener('DOMContentLoaded', function() {
    
    const welcomeMessage = document.getElementById('welcomeMessage');
    const userPhoneDisplay = document.getElementById('userPhoneDisplay');
    const userAddressDisplay = document.getElementById('userAddressDisplay');
    const orderHistoryList = document.getElementById('orderHistoryList');
    const clearDataBtn = document.getElementById('clearDataBtn');
    const registerForm = document.getElementById('registerForm');

    const userNameInput = document.getElementById('userName');
    const userPhoneInput = document.getElementById('userPhone');
    const userAddressInput = document.getElementById('userAddress');

    function updateProfileUI() {
        const savedName = localStorage.getItem('pizzeria_client_name');
        const savedPhone = localStorage.getItem('pizzeria_client_phone');
        const savedAddress = localStorage.getItem('pizzeria_client_address');
        
        if (savedName && savedPhone) {
            welcomeMessage.style.display = 'block';
            welcomeMessage.textContent = `Привет, ${savedName}!`;
            
            userPhoneDisplay.style.display = 'block';
            userPhoneDisplay.textContent = `Телефон: ${savedPhone}`;
            
            if (savedAddress) {
                userAddressDisplay.style.display = 'block';
                userAddressDisplay.textContent = `Основной адрес: ${savedAddress}`;
            } else {
                userAddressDisplay.style.display = 'none';
            }
            
            registerForm.style.display = 'none';

            userNameInput.value = savedName;
            userPhoneInput.value = savedPhone;
            if (savedAddress) userAddressInput.value = savedAddress;

            userNameInput.readOnly = true;
            userPhoneInput.readOnly = true;
            userNameInput.style.backgroundColor = '#eee';
            userPhoneInput.style.backgroundColor = '#eee';
            userNameInput.style.color = '#333';
            userPhoneInput.style.color = '#333';
            
        } else {
            welcomeMessage.style.display = 'none';
            userPhoneDisplay.style.display = 'none';
            userAddressDisplay.style.display = 'none';
            
            registerForm.style.display = 'block';

            userNameInput.readOnly = false;
            userPhoneInput.readOnly = false;
            userNameInput.style.backgroundColor = '#fff';
            userPhoneInput.style.backgroundColor = '#fff';
            userNameInput.style.color = '#333';
            userPhoneInput.style.color = '#333';
        }

        const history = JSON.parse(localStorage.getItem('pizzeria_order_history')) || [];
        
        if (history.length === 0) {
            orderHistoryList.innerHTML = '<li>Заказов пока нет.</li>';
            clearDataBtn.style.display = 'none';
        } else {
            orderHistoryList.innerHTML = '';
            history.reverse().forEach(order => {
                const li = document.createElement('li');
                li.style.marginBottom = '10px';
                li.innerHTML = `
                    <b>${order.date}</b>: ${order.items} — <b>${order.total} ₽</b><br>
                    <span style="font-size: 12px; color: #888;">Адрес: ${order.address}</span>
                `;
                orderHistoryList.appendChild(li);
            });
            clearDataBtn.style.display = 'inline-block';
        }
    }

    // ФУНКЦИЯ АВТОЗАПОЛНЕНИЯ ПРИ ОТКРЫТИИ ОКНА ЗАКАЗА
    function fillOrderForm() {
        const savedName = localStorage.getItem('pizzeria_client_name');
        const savedPhone = localStorage.getItem('pizzeria_client_phone');
        const savedAddress = localStorage.getItem('pizzeria_client_address');

        if (savedName && savedPhone) {
            userNameInput.value = savedName;
            userPhoneInput.value = savedPhone;
            if (savedAddress) userAddressInput.value = savedAddress;
        }
    }

    // Слушаем изменения в адресной строке (когда открывается модальное окно)
    window.addEventListener('hashchange', function() {
        if (window.location.hash === '#order') {
            fillOrderForm();
        }
    });

    // Если страница загрузилась сразу с открытым окном (например, по ссылке)
    if (window.location.hash === '#order') {
        fillOrderForm();
    }


    if (clearDataBtn) {
        clearDataBtn.addEventListener('click', function() {
            Swal.fire({
                title: 'Выйти из профиля?',
                text: "Ваша история заказов и данные будут удалены с этого устройства.",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d9382c',
                cancelButtonColor: '#6c757d',
                confirmButtonText: 'Да, выйти',
                cancelButtonText: 'Отмена'
            }).then((result) => {
                if (result.isConfirmed) {
                    localStorage.clear();
                    userNameInput.value = '';
                    userPhoneInput.value = '';
                    userAddressInput.value = '';
                    updateProfileUI();
                    Swal.fire('Выход выполнен', 'Данные очищены.', 'success');
                }
            });
        });
    }

    updateProfileUI();

    const form = document.forms['orderForm'];

    if (form) {
        form.addEventListener('submit', function(event) {
            event.preventDefault();

            const savedName = localStorage.getItem('pizzeria_client_name');
            const savedPhone = localStorage.getItem('pizzeria_client_phone');
            
            if (savedName && savedPhone) {
                userNameInput.value = savedName;
                userPhoneInput.value = savedPhone;
            }

            const formData = new FormData(form);

            const name = formData.get('userName').trim();
            const phone = formData.get('userPhone').trim();
            const address = formData.get('userAddress').trim();
            
            const price1 = parseInt(formData.get('pizza1'));
            const quantity = parseInt(formData.get('quantity'));

            let price2 = 0;
            let pizza2Name = '';
            if (formData.get('addExtra')) {
                price2 = parseInt(formData.get('pizza2'));
            }

            const select1 = document.getElementById('pizza1');
            const pizza1Name = select1.options[select1.selectedIndex].text.split(' — ')[0];
            
            const select2 = document.getElementById('pizza2');
            if (formData.get('addExtra')) {
                pizza2Name = select2.options[select2.selectedIndex].text.split(' — ')[0];
            }

            const total = (price1 * quantity) + price2;

            if (name === '' || phone === '' || address === '') {
                Swal.fire({ icon: 'error', title: 'Ошибка!', text: 'Заполните все поля.', confirmButtonColor: '#d9382c' });
                return;
            }
            if (quantity < 1) {
                Swal.fire({ icon: 'error', title: 'Ошибка!', text: 'Количество не может быть меньше 1.', confirmButtonColor: '#d9382c' });
                return;
            }

            localStorage.setItem('pizzeria_client_name', name);
            localStorage.setItem('pizzeria_client_phone', phone);
            localStorage.setItem('pizzeria_client_address', address);

            const savedHistory = JSON.parse(localStorage.getItem('pizzeria_order_history')) || [];
            
            const orderItems = `${pizza1Name} (x${quantity})` + (pizza2Name ? `, ${pizza2Name}` : '');
            const now = new Date();
            const dateStr = now.toLocaleDateString('ru-RU') + ' ' + now.toLocaleTimeString('ru-RU', {hour: '2-digit', minute:'2-digit'});

            const newOrder = {
                date: dateStr,
                items: orderItems,
                total: total,
                address: address
            };

            savedHistory.push(newOrder);
            localStorage.setItem('pizzeria_order_history', JSON.stringify(savedHistory));

            updateProfileUI();

            Swal.fire({
                icon: 'success',
                title: 'Заказ оформлен!',
                html: `Спасибо, <b>${name}</b>!<br>Заказ на <b>${total} ₽</b> принят.<br>Курьер приедет по адресу: <b>${address}</b>.<br>История доступна в ЛК.`,
                confirmButtonText: 'Отлично',
                confirmButtonColor: '#d9382c'
            }).then(() => {
                form.reset();
                window.location.hash = '#top'; 
            });
        });
    }
});