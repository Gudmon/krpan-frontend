import { HttpClient } from '@angular/common/http';
import { Injectable, computed, signal } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { KrpanTrailer } from '../../trailers/models/krpan-trailer';
import { KrpanCraneOverview } from '../../cranes/models/krpan-crane-overview';
import { KrpanCrane } from '../../cranes/models/krpan-crane';
import { ConfigurationItem } from '../../../../../models/configuration-item';
import { KrpanTrailerOverview } from '../../trailers/models/krpan-trailer-overview';
import { Cloudinary } from '@cloudinary/url-gen/instance/Cloudinary';
import { fill } from '@cloudinary/url-gen/actions/resize';
import { format, quality } from '@cloudinary/url-gen/actions/delivery';
import { parsePrice } from '../../../../../utils/price.utils';

@Injectable({
  providedIn: 'root'
})
export class KrpanService {
  //private url = 'http://localhost:5140';
  private url = 'https://calculator-app-api.azurewebsites.net';

  public _selectedMachineType = new BehaviorSubject<number | null>(null);
  public selectedMachineType$ = this._selectedMachineType.asObservable();

  public _selectedChassisType = new BehaviorSubject<number | null>(null);
  public selectedChassisType$ = this._selectedChassisType.asObservable();

  public _trailerPrice = signal<number>(0);
  public _cranePrice = signal<number>(0);

  public _selectedCrane = new BehaviorSubject<KrpanCraneOverview | undefined>(undefined);
  public selectedCrane$ = this._selectedCrane.asObservable();

  public _selectedTrailer = new BehaviorSubject<KrpanTrailerOverview | undefined>(undefined);
  public selectedTrailer$ = this._selectedTrailer.asObservable();

  public _selectedAccordion = signal(0);

  public _deleteCrane = new BehaviorSubject<boolean>(false);
  public deleteCrane$ = this._deleteCrane.asObservable();

  public _deleteTrailer = new BehaviorSubject<boolean>(false);
  public deleteTrailer$ = this._deleteTrailer.asObservable();

  public _craneSelected = new BehaviorSubject<boolean>(false);
  public craneSelected$ = this._craneSelected.asObservable();

  public _trailerSelected = new BehaviorSubject<boolean>(false);
  public trailerSelected$ = this._trailerSelected.asObservable();

  public _totalPrice = computed(() => this._trailerPrice() + this._cranePrice());

  cld = new Cloudinary({
        cloud: {
            cloudName: 'dhidgc7eu'
        }
    });

  videos = new Map<string, string[]>();

  // CRANES
  public selectedSlewingDrive = signal<ConfigurationItem | undefined>(undefined);
  public selectedCraneControl = signal<ConfigurationItem | undefined>(undefined);
  public selectedControlLevelProtection = signal<ConfigurationItem | undefined>(undefined);
  public selectedTractorHydraulics = signal<ConfigurationItem | undefined>(undefined);
  public selectedRotator = signal<ConfigurationItem | undefined>(undefined);
  public selectedGrapple = signal<ConfigurationItem | undefined>(undefined);
  public selectedShockAbsorber = signal<ConfigurationItem | undefined>(undefined);
  public selectedPlatform = signal<ConfigurationItem | undefined>(undefined);
  public selectedLight = signal<ConfigurationItem | undefined>(undefined);
  public selectedCardanShaft = signal<ConfigurationItem | undefined>(undefined);
  public selectedHydraulicOil = signal<ConfigurationItem | undefined>(undefined);
  public selectedPump = signal<ConfigurationItem | undefined>(undefined);
  public selectedCraneSupportLeg = signal<ConfigurationItem | undefined>(undefined);
  public selectedJoystick = signal<ConfigurationItem | undefined>(undefined);
  public selectedOilTank = signal<ConfigurationItem | undefined>(undefined);
  public selectedOilCooler = signal<ConfigurationItem | undefined>(undefined);


  // TRAILERS
  public selectedFrame = signal<ConfigurationItem | undefined>(undefined);
  public selectedLamp = signal<ConfigurationItem | undefined>(undefined);
  public selectedTrailerBrakeLamp = signal<ConfigurationItem | undefined>(undefined);
  public selectedWheelChock = signal<ConfigurationItem | undefined>(undefined);
  public selectedDrawbarSteering = signal<ConfigurationItem | undefined>(undefined);
  public selectedSupportLeg = signal<ConfigurationItem | undefined>(undefined);
  public selectedPropulsion = signal<ConfigurationItem | undefined>(undefined);
  public selectedAdjustableDrive = signal<ConfigurationItem | undefined>(undefined);
  public selectedTyre = signal<ConfigurationItem | undefined>(undefined);
  public selectedBrake = signal<ConfigurationItem | undefined>(undefined);
  public selectedHandBrake = signal<ConfigurationItem | undefined>(undefined);
  public selectedStanchion = signal<ConfigurationItem | undefined>(undefined);
  public selectedClutch = signal<ConfigurationItem | undefined>(undefined);
  public selectedDrawbar = signal<ConfigurationItem | undefined>(undefined);
  public selectedCouplingDevice = signal<ConfigurationItem | undefined>(undefined);
  public selectedBBox = signal<ConfigurationItem | undefined>(undefined);
  public selectedBaleTransportPlatform = signal<ConfigurationItem | undefined>(undefined);
  public selectedCargoSpaceExtension = signal<ConfigurationItem | undefined>(undefined);
  public selectedAxeHolder = signal<ConfigurationItem | undefined>(undefined);
  public selectedChainsawHolder = signal<ConfigurationItem | undefined>(undefined);
  public selectedFuelTankHolder = signal<ConfigurationItem | undefined>(undefined);
  public selectedToolBox = signal<ConfigurationItem | undefined>(undefined);
  public selectedPlato = signal<ConfigurationItem | undefined>(undefined);
  public selectedExtension = signal<ConfigurationItem | undefined>(undefined);
  public selectedGrappleLocation = signal<ConfigurationItem | undefined>(undefined);
    
  public selectedTrailerShipping = signal<ConfigurationItem | undefined>(undefined);
  public selectedMOT = signal<ConfigurationItem | undefined>(undefined);

  constructor(private httpClient: HttpClient) { }
  
  getTrailers(): Observable<KrpanTrailerOverview[]> {
    return this.httpClient.get<KrpanTrailerOverview[]>(`${this.url}/Krpan/trailers`).pipe(
            map((trailerOvewViews: KrpanTrailerOverview[]) => {
                trailerOvewViews.map((trailerOvewView) => {
                    trailerOvewView.image = this.cld.image(trailerOvewView.imageUrl).resize(fill().width(300).height(200));
                });
                return trailerOvewViews;
            })
        );
}

  getTrailer(id: number): Observable<KrpanTrailer>{
    this.setVideos(); 
    
    return this.httpClient.get<KrpanTrailer>(`${this.url}/Krpan/trailers/${id}`).pipe(
      map((trailer: KrpanTrailer) => {
        trailer.images = (trailer.imageUrls ?? []).map((imageUrl) => this.cld.image(imageUrl));
        trailer.price = parsePrice(trailer.price);

        // for (const crane of trailer.krpanCrane){
        //   crane.imgUrl = `../../../../../assets/${crane.name}-1.jpg`
        // }
        //this._selectedTrailer.next(trailer);
        
        return trailer;
      })
  
    );
  }

  getCranes(): Observable<KrpanCraneOverview[]>{
    return this.httpClient.get<KrpanCraneOverview[]>(`${this.url}/Krpan/cranes`).pipe(
      map((craneOverViews: KrpanCraneOverview[]) => {
        for (const craneOverView of craneOverViews) {
          craneOverView.imgUrl = `../../../../../assets/${craneOverView.name}-1.jpg`;
          craneOverView.price = parsePrice(craneOverView.price);
        }
        return craneOverViews;
      })
    );
  }

  getCrane(id: number): Observable<KrpanCrane>{
    this.setVideos();

    return this.httpClient.get<KrpanCrane>(`${this.url}/Krpan/cranes/${id}`).pipe(
      map((crane: KrpanCrane) => {
        crane.price = parsePrice(crane.price);
        crane.videoIds = this.getVideosByKey(crane.name)
        //this._selectedCrane.next(crane);
        crane.imgUrls = [`../../../../../assets/${crane.name}-1.jpg`]
        for (const trailer of crane.trailers){
            trailer.imageUrl = `../../../../../assets/${trailer.name}-1.jpg`;
        }
        return crane;
      })
    );
  }

  getVideosByKey(key: string): string[] | undefined {
    return this.videos.get(key);
  }

  setVideos(){
    // trailers
    this.videos.set("Krpan 6S", ["5-tqIrDOU0I", "OUXj3T4seD0"]);

    // cranes
    this.videos.set("Krpan 2.42", ["fEDDjo_K3E8"]);
  }

  deleteTrailer(){
    this.selectedFrame.set(undefined);
    this.selectedLamp.set(undefined);
    this.selectedTrailerBrakeLamp.set(undefined);
    this.selectedDrawbarSteering.set(undefined);
    this.selectedLamp.set(undefined);
    this.selectedSupportLeg.set(undefined);
    this.selectedTyre.set(undefined);
    this.selectedBrake.set(undefined);
    this.selectedHandBrake.set(undefined);
    this.selectedPropulsion.set(undefined);
    this.selectedAdjustableDrive.set(undefined);
    this.selectedClutch.set(undefined);
    this.selectedDrawbar.set(undefined);
    this.selectedBBox.set(undefined);
    this.selectedBaleTransportPlatform.set(undefined);
    this.selectedAxeHolder.set(undefined);
    this.selectedChainsawHolder.set(undefined);
    this.selectedFuelTankHolder.set(undefined);
    this.selectedToolBox.set(undefined);
    this.selectedPlato.set(undefined);
    this.selectedExtension.set(undefined);
    this.selectedGrappleLocation.set(undefined);
    
    this.selectedTrailerShipping.set(undefined);
    this.selectedMOT.set(undefined);
  }

  deleteCrane(){
    this.selectedSlewingDrive.set(undefined);
    this.selectedCraneControl.set(undefined);
    this.selectedControlLevelProtection.set(undefined);
    this.selectedTractorHydraulics.set(undefined);
    this.selectedGrapple.set(undefined);
    this.selectedRotator.set(undefined);
    this.selectedShockAbsorber.set(undefined);
    this.selectedPlatform.set(undefined);
    this.selectedLight.set(undefined);
    this.selectedCardanShaft.set(undefined);
    this.selectedHydraulicOil.set(undefined);
    this.selectedPump.set(undefined);
    this.selectedJoystick.set(undefined);
    this.selectedCraneSupportLeg.set(undefined);
    this.selectedOilTank.set(undefined);
    this.selectedOilCooler.set(undefined);
  }

}
