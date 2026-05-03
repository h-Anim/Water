import * as THREE from 'three';
import { GUI } from './lib/lil-gui.module.min.js';
import { VertexNormalsHelper } from './lib/VertexNormalsHelper.js';

let camera, scene, renderer, stats, material, timer;
let mouseX = 0, mouseY = 0;
var mouse = { x: 0, y: 0 }; //переменная для хранения координат мыши

let windowHalfX = window.innerWidth / 2;
let windowHalfY = window.innerHeight / 2;

var keyboard;

var N = 100;
var radius = N*0.8;
var center = new THREE.Vector3(N/2, 0, N/2);

var angle = 0.0;

//===================
var triangleMesh;
var geometry = new THREE.BufferGeometry();

var p, n; 
var A = [], B = [];

var time = 0.0;

var targetList = [];

//===================

var VISCOSITY = 0.05;  
var DROP_POWER = 15.0;
var DROPS_PER_SECOND = 1;

//===================

const gui = new GUI( { width: 310 } );

init();

function init() {

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 2, 3000);
    //camera.position.z = 100;


    timer = new THREE.Timer();
    timer.connect(document);

    scene = new THREE.Scene();

    //===================

    var x = center.x + radius * Math.cos(angle);
    var z = center.z + radius * Math.sin(angle);

    camera.position.set(x, N/1.5, z);
    camera.lookAt(center);

    //===================

    renderer = new THREE.WebGLRenderer();

    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setAnimationLoop(animate);
    // renderer.setClearColor( 0x000000ff, 1);
    document.body.appendChild(renderer.domElement);

    keyboard = new THREEx.KeyboardState();

    document.body.style.touchAction = 'none';
    document.body.addEventListener('pointermove', onPointerMove);
    document.body.addEventListener('mousedown',onDocumentMouseDown,false);

    //

    window.addEventListener('resize', onWindowResize);

    //===================

    const directionalLight = new THREE.DirectionalLight( 0xffffff, 2 );
    scene.add( directionalLight );

    createPlane();

    //===================

    createPanel();
}

function onWindowResize() 
{
    windowHalfX = window.innerWidth / 2;
    windowHalfY = window.innerHeight / 2;

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
}

function onDocumentMouseDown( event ) 
{
    //определение позиции мыши 
    mouse.x = ( event.clientX / window.innerWidth ) * 2 - 1; 
    mouse.y = -( event.clientY / window.innerHeight ) * 2 + 1; 
    
    //создание луча, исходящего из позиции камеры и проходящего сквозь позицию курсора мыши 
    var vector = new THREE.Vector3( mouse.x, mouse.y, 1 ); 
    vector.unproject(camera); 
    var ray = new THREE.Raycaster( camera.position, vector.sub( camera.position ).normalize() ); 
    
    // создание массива для хранения объектов, с которыми пересечётся луч 
    var intersects = ray.intersectObjects( targetList ); 
    
    // если луч пересёк какой-либо объект из списка targetList 
    if ( intersects.length > 0 ) 
    { 
        //печать списка полей объекта 
        //console.log(intersects[0]); 

        var i1 = Math.floor(intersects[0].point.z);
                
        var j1 = Math.floor(intersects[0].point.x);
        
        if (i1 < 10) i1 += 10;
        if (i1 > N-10) i1 -= 10;

        if (j1 < 10) j1 += 10;
        if (j1 > N-10) j1 -= 10;

        for(var i=-3;i<4;i++)
        {
            for(var j=-3;j<4;j++)
            {
                //if ((i+i1+3)+(j+j1+3)*N < 5 || ((i+i1+3)+(j+j1+3)*N) >= n.length-5)
                //    continue;

                var v=DROP_POWER-i*i-j*j;
                            
                if (v<0.0)
                    v=0.0;

                n[(i+i1+3)+(j+j1+3)*N].y -= v*0.6;
            }
        }
    }
}

function onPointerMove(event) 
{
    if (event.isPrimary === false) return;

    mouseX = event.clientX - windowHalfX;
    mouseY = event.clientY - windowHalfY;
}

function animate() 
{
    timer.update();

    if (triangleMesh != null)
        animateWater(timer.getDelta());

    if (keyboard.pressed('left')) {

        angle += Math.PI / 4 * timer.getDelta();
        var x = center.x + radius * Math.cos(angle);
        var z = center.z + radius * Math.sin(angle);
        camera.position.set(x, camera.position.y, z);
        camera.lookAt(center);
    }
    if (keyboard.pressed('right')) {
        angle -= Math.PI / 4 * timer.getDelta();
        var x = center.x + radius * Math.cos(angle);
        var z = center.z + radius * Math.sin(angle);
        camera.position.set(x, camera.position.y, z);
        camera.lookAt(center);
    }

    render();
}

function render() 
{

    renderer.render(scene, camera);

}

function createPlane()
{
    var vertices = []; //
    var faces = [];    //
    var uvs = [];

    // Создание структуры для хранения вершин
    //geometry = new THREE.BufferGeometry();

    for (var i = 0; i < N; i++)
    for (var j = 0; j < N; j++)
    {
        // Добавление координат вершин в массив вершин
        vertices.push( i, 0.0, j);
        //colors.push(i/N, 0, j/N); //
        //Добавление текстурных координат для каждой вершины
        uvs.push(i/(N-1), j/(N-1));
    }

    //Добавление индексов (порядок соединения вершин) в массив индексов
    for (var i = 0; i < N-1; i++)
    for (var j = 0; j < N-1; j++)
    {
        var ind1 = i+j*N;
        var ind2 = (i+1)+j*N;
        var ind3 = i+(j+1)*N;
        var ind4 = (i+1)+(j+1)*N;

        faces.push(ind1, ind2, ind3);
        faces.push(ind2, ind4, ind3);
    }

    //Добавления массивов вершин, индексов и текстурных координат в геометрию

    geometry.setAttribute( 'position', new THREE.Float32BufferAttribute( vertices, 3 ) );
    geometry.setIndex( faces );
    geometry.setAttribute( 'uv', new THREE.Float32BufferAttribute( uvs, 2 ) );

    geometry.computeVertexNormals();
    
    var tex = new THREE.TextureLoader().load( 'img/tex_Water.jpg' );

    // Режим повторения текстуры
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    
    // Повторить текстуру 10х10 раз
    //tex.repeat.set( 10, 10 );

    var triangleMaterial = new THREE.MeshLambertMaterial({
        map: tex,
        wireframe: true,
        opacity: 0.5,
        side: THREE.DoubleSide
    });
            
    // Создание объекта и установка его в определённую позицию
    triangleMesh = new THREE.Mesh(geometry, triangleMaterial);
    triangleMesh.position.set(0.0, 0.0, 0.0);

    // Добавление объекта в сцену
    scene.add(triangleMesh);

    targetList.push(triangleMesh);

    for(var i = 0; i < N*N; i++)
    {
        A.push(new THREE.Vector3(0, 0, 0));
        B.push(new THREE.Vector3(0, 0, 0));
    }
    p = A;
    n = B;
}


function createPanel() 
{
    //================================================================================
    var settings = { Viscosity: VISCOSITY, Drop_Power: DROP_POWER, Drops_Per_Second: DROPS_PER_SECOND, Wireframe_Mode: true}

    gui.add( settings, 'Viscosity', 0.01, 0.1, 0.01 ).onChange( value => {
        VISCOSITY = value;
    } ); // min, max

    gui.add( settings, 'Drop_Power', 1, 50, 1 ).onChange( value => {
        DROP_POWER = value;
    } ); // min, max, step

        
    gui.add( settings, 'Drops_Per_Second', 0, 30, 1 ).onChange( value => {
        DROPS_PER_SECOND = value;
    } ); // min, max, step

    gui.add( settings, 'Wireframe_Mode' ).onChange( value => {
        triangleMesh.material.wireframe = value;
    } );

    //================================================================================

}

//original http://www.gamedev.ru/code/articles/?id=4205
function animateWater(delta)
{
    var i,j,i1,j1;

    if (DROPS_PER_SECOND > 0)
    {
        //onsole.log(n);
        //console.log(geometry);

        time += delta;
        if (time > 1/DROPS_PER_SECOND)
        {
            time = 0.0;

                i1 = Math.floor(Math.random()*(N-10))+5;
                j1 = Math.floor(Math.random()*(N-10))+5;

                if (i1 < 10) i1 += 10;
                if (i1 > N-10) i1 -= 10;

                if (j1 < 10) j1 += 10;
                if (j1 > N-10) j1 -= 10;
                /*1*/
                //console.log(i1, j1);
                //*
                //if((Math.random()&N)===0)
                    for(i=-3;i<4;i++)
                    {
                        for(j=-3;j<4;j++)
                        {
                            //if ((i+i1+3)+(j+j1+3)*N < 0 || ((i+i1+3)+(j+j1+3)*N) >= (n.length-1))
                            //    continue;

                            var v=DROP_POWER-i*i-j*j;
                            
                            if (v<0.0)
                                v=0.0;

                            //console.log((i+i1+3)+(j+j1+3)*N);

                            n[(i+i1+3)+(j+j1+3)*N].y -= v*0.6;
                        }
                    }
        }
    }

    //==================================================================

    var vertices = geometry.getAttribute("position");

      //*  
    for(i=1;i<N-1;i++)
    {
        for(j=1;j<N-1;j++)
        {
        //    console.log('2');
        var ind = (i+j*N)*3+1;

        vertices.array[ind] = n[i+j*N].y;

        //    wat.geometry.vertices[i+j*N].y=n[i+j*N].y;

          //  console.log('3');
            var laplas=(n[(i-1)+j*N].y+
                          n[(i+1)+j*N].y+
                          n[i+(j+1)*N].y+
                          n[i+(j-1)*N].y)*0.25-n[i+j*N].y;

           // console.log('4');
            p[i+j*N].y=((2.0-VISCOSITY)*n[i+j*N].y-p[i+j*N].y*(1.0-VISCOSITY)+laplas);
           // p[i+j*N].y *= delta;
        }
    }

            geometry.setAttribute('position', vertices);
            geometry.computeVertexNormals();
            geometry.attributes.normal.needsUpdate = true;
            geometry.attributes.position.needsUpdate = true;
    /*6*/

    var sw;
    sw=p;p=n;n=sw;
    //*/
}