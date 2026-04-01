import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export default class WebGLManager {
  constructor(canvasId, onModelLoad) {
    this.canvas = document.getElementById(canvasId);
    this.onModelLoad = onModelLoad;
    
    this.scene = new THREE.Scene();
    this.clock = new THREE.Clock();
    
    this.modelGroup = new THREE.Group();
    this.scene.add(this.modelGroup);
    
    this.birdModel = null;
    this.mixer = null;

    this.initRenderer();
    this.initCamera();
    this.initLights();
    this.loadModel();
    this.bindEvents();
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); 
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2; // Slightly boosted for cinematic pop
  }

  initCamera() {
    this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.set(0, 0, 5);
  }

  initLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    
    // Warm Key Light (Top-Left)
    const keyLight = new THREE.SpotLight(0xffffff, 5);
    keyLight.position.set(-5, 5, 5);
    keyLight.penumbra = 0.5;

    // Magenta Rim Light (Back-Right) - This creates the professional edge glow
    const rimLight = new THREE.PointLight(0xD40055, 8, 10);
    rimLight.position.set(3, 2, -3);

    this.scene.add(ambientLight, keyLight, rimLight);
  }

  loadModel() {
    const loader = new GLTFLoader();

    loader.load(
      './assets/Hummingbird_loop.glb',
      (gltf) => {
        this.birdModel = gltf.scene;
        
        // --- SCALE & POSITION ---
        // Pushing scale to 20 for a much more dominant presence
        this.birdModel.scale.setScalar(20.0); 
        
        // --- MATERIAL CUSTOMIZATION ---
        this.birdModel.traverse((child) => {
          if (child.isMesh) {
            // Option: High-End Iridescent Sheen
            // We increase metalness and decrease roughness to catch the Spotlights
            child.material.metalness = 0.7;
            child.material.roughness = 0.3;
            
            // If the model looks too dark, we can boost the emissive property
            // child.material.emissive = new THREE.Color(0x220011);
            // child.material.emissiveIntensity = 0.5;
          }
        });

        this.modelGroup.add(this.birdModel);

        // Initial Hero State
        this.modelGroup.position.set(2.5, 0, -1); 
        this.modelGroup.rotation.y = -0.8;
        this.modelGroup.rotation.z = 0;

        if (gltf.animations && gltf.animations.length > 0) {
          this.mixer = new THREE.AnimationMixer(this.birdModel);
          const action = this.mixer.clipAction(gltf.animations[0]);
          action.play();
          // Speed up wing flaps for a "hyper-fast" feel
          action.timeScale = 1.2; 
        }

        if (this.onModelLoad) this.onModelLoad();
      },
      undefined,
      (error) => console.error('Failed to load GLB:', error)
    );
  }

  update() {
    const delta = this.clock.getDelta();
  const elapsed = this.clock.getElapsedTime();

    if (this.mixer) this.mixer.update(delta);

    if (this.birdModel) {
    // Standard floating math
    const targetY = Math.sin(elapsed * 2.0) * 0.1;
    
    // Lazy Lerp: (Current Position) + (Target - Current) * (Smoothness)
    // 0.05 makes it move very slowly toward the target
    this.birdModel.position.y += (targetY - this.birdModel.position.y) * 0.05;
    
    // Subtle lazy rotation
    const targetRotZ = Math.sin(elapsed * 1.2) * 0.05;
    this.birdModel.rotation.z += (targetRotZ - this.birdModel.rotation.z) * 0.05;
  }

    this.renderer.render(this.scene, this.camera);
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }
}