import SwiftUI
import SceneKit

// The offline exporter packs the city followed by six miniature detectives,
// and each place away from Dealey Plaza as Site<i>.bin with its own atlas.
private struct Models {
    let data: Data
    private var offset=0
    init(_ file:String="Hotel.bin"){ data=(try? Data(contentsOf:asset(file), options:.mappedIfSafe)) ?? Data() }
    mutating func read(hotel:Bool=false,texture:String="Hotel.png") -> SCNNode {
        guard offset+8<=data.count else {return SCNNode()}
        func integer(_ index:Int)->Int {data.withUnsafeBytes{Int($0.loadUnaligned(fromByteOffset:index,as:UInt32.self))}}
        let vertices=integer(offset),indices=integer(offset+4)
        offset+=8
        let vertexData=data.subdata(in:offset..<(offset+vertices*44))
        offset+=vertices*44
        let indexData=data.subdata(in:offset..<(offset+indices*4))
        offset+=indices*4
        var sources:[SCNGeometrySource]=[SCNGeometrySource.Semantic.vertex,.normal,.color].enumerated().map { i,semantic in
            SCNGeometrySource(data:vertexData,semantic:semantic,vectorCount:vertices,usesFloatComponents:true,componentsPerVector:3,bytesPerComponent:4,dataOffset:12*i,dataStride:44)
        }
        if hotel {
            sources.append(SCNGeometrySource(data:vertexData,semantic:.texcoord,vectorCount:vertices,usesFloatComponents:true,componentsPerVector:2,bytesPerComponent:4,dataOffset:36,dataStride:44))
        }
        let element=SCNGeometryElement(data:indexData,primitiveType:.triangles,primitiveCount:indices/3,bytesPerIndex:4)
        let model=SCNGeometry(sources:sources,elements:[element])
        let material=SCNMaterial()
        if hotel {
            material.lightingModel = .constant
            material.diffuse.contents=UIImage(contentsOfFile:asset(texture).path)
            material.diffuse.minificationFilter = .linear
            material.diffuse.magnificationFilter = .linear
            material.diffuse.mipFilter = .none
            material.diffuse.wrapS = .clamp
            material.diffuse.wrapT = .clamp
        }else{
            material.lightingModel = .blinn
            material.diffuse.contents=UIColor.white
            material.specular.contents=UIColor(white:0.2,alpha:1)
            material.shininess=0.52
        }
        model.materials=[material]
        return SCNNode(geometry:model)
    }
}

struct Hotel: UIViewRepresentable {
    let board: Board
    class Layout {
        var pawns=[SCNNode]()
        var last=[Board.Player]()
        var camera=SCNNode()
        var focused:Int?
        var root=SCNNode()
        var city=SCNNode()
        var sites=[Int:SCNNode]()
        var model = -1
    }
    func makeCoordinator()->Layout {Layout()}
    // Small soft light sources are added after the opaque set. Depth testing
    // hides them behind walls and keeps the miniature's silhouette readable.
    private func glowImage(cool:Bool=false,shadow:Bool=false)->UIImage {
        let fmt=UIGraphicsImageRendererFormat()
        fmt.scale=1
        let paint=UIGraphicsImageRenderer(size:CGSize(width:128,height:128),format:fmt)
        return paint.image { image in
            let color=shadow ? UIColor.black : cool ? UIColor(red:0.60,green:0.75,blue:0.96,alpha:1)
                                                   : UIColor(red:1,green:0.76,blue:0.42,alpha:1)
            let stops:[CGFloat]=shadow ? [0.95,0.93,0.70,0.28,0] : [0.78,0.43,0.16,0.048,0]
            let colors=stops.map{color.withAlphaComponent($0).cgColor} as CFArray
            if let gradient=CGGradient(colorsSpace:CGColorSpaceCreateDeviceRGB(),colors:colors,locations:[0,0.12,0.32,0.59,1]){
                let center=CGPoint(x:64,y:64)
                image.cgContext.drawRadialGradient(gradient,startCenter:center,startRadius:0,endCenter:center,endRadius:64,options:[])
            }
        }
    }
    private func softPlane(_ texture:UIImage, width:CGFloat,height:CGFloat,shadow:Bool=false)->SCNNode {
        let geometry=SCNPlane(width:width,height:height)
        let material=SCNMaterial()
        material.lightingModel = .constant
        material.diffuse.contents=texture
        material.blendMode=shadow ? .alpha : .add
        material.writesToDepthBuffer=false
        material.isDoubleSided=true
        geometry.materials=[material]
        let node=SCNNode(geometry:geometry)
        node.castsShadow=false
        node.renderingOrder=shadow ? 1:2
        return node
    }
    private func addPracticalLights(_ root:SCNNode,_ file:String="Lamps.json") {
        guard let data=try? Data(contentsOf:asset(file)),
              let lamps=try? JSONDecoder().decode([[Float]].self,from:data) else{return}
        let warm=glowImage(),cold=glowImage(cool:true)
        for lamp in lamps where lamp.count==6 {
            let width=CGFloat(lamp[3])
            let node=softPlane(lamp[5]>0 ? cold:warm,width:width,height:width)
            node.position=SCNVector3(lamp[0],lamp[1],lamp[2])
            node.constraints=[SCNBillboardConstraint()]
            node.opacity=CGFloat(lamp[4])*0.67
            root.addChildNode(node)
        }
    }
    func makeUIView(context:Context)->SCNView {
        let view=SCNView()
        view.backgroundColor = .clear
        view.isOpaque=false
        view.antialiasingMode = .multisampling4X
        view.preferredFramesPerSecond=30
        let scene=SCNScene()
        let root=scene.rootNode
        var kit=Models()
        let city=SCNNode()
        city.addChildNode(kit.read(hotel:true))
        addPracticalLights(city)
        root.addChildNode(city)
        context.coordinator.city=city
        context.coordinator.root=root
        let contact=glowImage(shadow:true)
        for _ in 0..<6 {
            let piece=kit.read()
            piece.eulerAngles.y=0.57
            let occlusion=softPlane(contact,width:1.75,height:1.22,shadow:true)
            occlusion.eulerAngles.x = -.pi/2
            occlusion.position=SCNVector3(0,0.003,0.1)
            piece.addChildNode(occlusion)
            piece.isHidden=true
            root.addChildNode(piece);context.coordinator.pawns.append(piece)
        }
        let camera=SCNNode()
        camera.camera=SCNCamera()
        camera.position=SCNVector3(9.8,25.9,32.4)
        camera.look(at:SCNVector3(0,0.2,0))
        camera.camera?.fieldOfView=29
        camera.camera?.zFar=110
        camera.camera?.wantsHDR=true
        camera.camera?.wantsExposureAdaptation=false
        camera.camera?.bloomIntensity=0.32
        camera.camera?.bloomThreshold=0.85
        camera.camera?.bloomBlurRadius=9
        root.addChildNode(camera)
        view.pointOfView=camera
        context.coordinator.camera=camera
        func light(_ kind:SCNLight.LightType,_ power:CGFloat,_ color:UIColor,_ x:Float,_ y:Float,_ z:Float)->SCNLight{
            let lamp=SCNLight();lamp.type=kind;lamp.intensity=power;lamp.color=color
            let node=SCNNode();node.light=lamp;node.position=SCNVector3(x,y,z)
            node.look(at:SCNVector3(0,0,0));root.addChildNode(node)
            return lamp
        }
        // The static set carries its own light and shadows. Only the six
        // moving tokens need dynamic lights and specular highlights.
        // The November midday sun from the south-southwest (as SUN in scene.js),
        // a cool sky and a faint bounce from the north-east.
        _=light(.directional,1450,UIColor(red:1,green:0.92,blue:0.8,alpha:1),-14.4,21.6,24.9)
        _=light(.ambient,360,UIColor(red:0.8,green:0.85,blue:0.94,alpha:1),0,1,0)
        _=light(.directional,380,UIColor(red:0.78,green:0.85,blue:1,alpha:1),10,8,-12)
        view.scene=scene
        return view
    }
    // A place's miniature is loaded the first time someone goes there.
    private func site(_ i:Int,_ coord:Layout)->SCNNode {
        if let node=coord.sites[i] {return node}
        let node=SCNNode()
        var kit=Models("Site\(i).bin")
        let jpeg="Site\(i).jpg"
        let texture=FileManager.default.fileExists(atPath:asset(jpeg).path) ? jpeg : "Site\(i).png"
        node.addChildNode(kit.read(hotel:true,texture:texture))
        addPracticalLights(node,"Site\(i).json")
        coord.root.addChildNode(node)
        coord.sites[i]=node
        return node
    }
    func updateUIView(_ uiView:SCNView,context:Context){
        let coord=context.coordinator
        let world=World.shared
        let modelOf={(i:Int)->Int in world.sites.contains(i) ? i : -1}
        // Each lead is shown in its place's close-up. Between leads the table is
        // the city, or the miniature of a far place where the player on turn stands.
        var model = -1
        var room:Int?=nil
        if let event=board.event,event.kind=="lead",world.places.indices.contains(event.place) {
            model=modelOf(event.place)
            if model<0,event.fact==nil,world.spots.indices.contains(event.place),world.spots[event.place] != nil {room=event.place}
        }else if let turn=board.turn,let player=board.players.first(where:{$0.id==turn}),world.distant.contains(player.room) {
            model=modelOf(player.room)
        }
        let changed=coord.model != model
        let still=UIAccessibility.isReduceMotionEnabled
        if changed {
            // The miniature on the table sinks into the dark and the next one
            // rises onto the plinth; the detectives are set down after it lands.
            let old=coord.model<0 ? coord.city : site(coord.model,coord)
            let next=model<0 ? coord.city : site(model,coord)
            coord.model=model
            for node in [coord.city]+Array(coord.sites.values) where node !== old && node !== next {node.isHidden=true;node.removeAllActions()}
            old.removeAllActions();next.removeAllActions()
            if still {
                old.isHidden=true;old.position.y=0;old.opacity=1
                next.isHidden=false;next.position.y=0;next.opacity=1
            }else{
                let sink=SCNAction.group([.moveBy(x:0,y:-1.8,z:0,duration:0.34),.fadeOut(duration:0.34)])
                sink.timingMode = .easeIn
                old.runAction(.sequence([sink,.hide(),.run{$0.position.y=0;$0.opacity=1}]))
                next.position.y = -1.8;next.opacity=0
                let rise=SCNAction.group([.move(to:SCNVector3(0,0,0),duration:0.7),.fadeIn(duration:0.7)])
                rise.timingMode = .easeOut
                next.runAction(.sequence([.wait(duration:0.34),.unhide(),rise]))
            }
        }
        if changed || coord.focused != room {
            coord.focused=room
            // Dolly along the viewing axis so the walls stay in perspective.
            var target=SCNVector3(9.8,25.9,32.4)
            if model>=0 {
                target=SCNVector3(9.8*0.72,0.2+25.7*0.72,32.4*0.72)
            }else if let room,let spot=world.spots[room] {
                target=SCNVector3(spot[0]+4.6,12.85,spot[2]+15.2)
            }
            let dolly=SCNAction.move(to:target,duration:still ? 0:1.15)
            dolly.timingMode = .easeInEaseOut
            if changed && !still {
                // Glide in on the new miniature from a little further out.
                let back=SCNVector3(target.x*1.22,0.2+(target.y-0.2)*1.22,target.z*1.22)
                coord.camera.runAction(.sequence([.wait(duration:0.3),.move(to:back,duration:0.04),dolly]),forKey:"investigate")
            }else{
                coord.camera.runAction(dolly,forKey:"investigate")
            }
        }
        guard changed || coord.last != board.players else{return}
        coord.last=board.players
        for (i,pawn) in coord.pawns.enumerated(){
            guard i<board.players.count,!board.players[i].failed else{pawn.isHidden=true;continue}
            let at=board.players[i].room
            let place:[Float]?=model>=0 ? (at==model && world.closeups.indices.contains(at) ? world.closeups[at] : nil)
                                        : (!world.distant.contains(at) && world.spots.indices.contains(at) ? world.spots[at] : nil)
            guard let spot=place else{pawn.isHidden=true;continue}
            let player=board.players[i],room=player.room
            let others=board.players.filter{$0.room==room && !$0.failed}
            let slot=Float(others.firstIndex(of:player) ?? 0)-Float(others.count-1)*0.5
            // The same spots as public/scene.js; only those in the miniature on the table.
            let (sx,sy,sz,alongX)=(spot[0],spot[1],spot[2],spot[3]==1)
            let target=SCNVector3(sx+(alongX ? slot*0.78:0),sy,sz+(alongX ? 0:slot*0.78))
            let opacity:CGFloat=player.online ? 1:0.4
            if changed && !still {
                pawn.removeAllActions()
                pawn.position=target;pawn.opacity=0;pawn.isHidden=false
                pawn.runAction(.sequence([.wait(duration:0.95),.fadeOpacity(to:opacity,duration:0.3)]),forKey:"land")
                continue
            }
            let fresh=pawn.isHidden
            pawn.isHidden=false
            pawn.opacity=opacity
            if fresh{pawn.position=target}
            else if pawn.position.x != target.x || pawn.position.z != target.z {
                pawn.runAction(.sequence([.moveBy(x:0,y:2.55,z:0,duration:0.15),.move(to:SCNVector3(target.x,target.y+2.55,target.z),duration:0.45),.move(to:target,duration:0.2)]),forKey:"move")
            }
        }
    }
}
