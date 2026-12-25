'use client';
import {RenewAd} from '@/ebikeWeb/sharedComponents/marketplaceActions';
import { usePakistanCities } from '@/ebikeWeb/utils/usePakistanCities';
import UsedBikeAttributesFields from '@/ebikeWeb/sharedComponents/usedBikeAttributes/fields';
import { readUsedBikeAttributes, serializeUsedBikeAttributes } from '@/ebikeWeb/utils/usedBikeAttributes';
import { confirmUsedBikePrice } from '@/ebikeWeb/utils/usedBikePrice';
import { getnewBikedetailsData, getSingleblogDetail, UpdateBlogById, UpdateNewBikeById, getSinglebikesDetail, UpdateUsedBikeById, getPageById, UpdatePageById, getBrandFromId, UpdateBrandById, getbrandData, getShopMainCategory, GetProductCompany, getProduct, GetSubCategByMainCateg, UpdateProductDetailById, getSessionData, getAuthorById, UpdateAuthorById, getAllAuthors } from '@/ebike-panel/ebike-panel-Function/globalfunction';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import { BrandArr, CityArr, YearArr } from '@/ebikeWeb/constants/globalData';
import { cloudinaryLoader, numericOnly, uplaodImageFunc } from '@/genericFunctions/geneFunc';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import FloaraTextarea from '../floaraEditiorTextarea';
import React, { useEffect, useState } from 'react';
import styles from './index.module.scss';
import Loader from '../loader/loader';
const jsCookie = require('js-cookie');
import CloseIcon from "@mui/icons-material/Close";
import { getProductCompany } from '@/ebikeShop/Shopfunctions/globalFuntions';


let BlogCategory = [
    {
        id: 1,
        categoryName: "News"
    },
    {
        id: 2,
        categoryName: "Bike Care"
    },
    {
        id: 3,
        categoryName: "Safety"
    },
    {
        id: 4,
        categoryName: "Safety"
    },
    {
        id: 5,
        categoryName: "Pakistan Motorcycle News"
    },
    {
        id: 6,
        categoryName: "Electric Bike News"
    },
    {
        id: 7,
        categoryName: "EV Industry"
    },
    {
        id: 8,
        categoryName: "Motorcycle Launches"
    },
    {
        id: 9,
        categoryName: "Motorcycle Prices"
    },
    {
        id: 10,
        categoryName: "Auto Industry"
    },
    {
        id: 11,
        categoryName: "Government/Policy"
    },
    {
        id: 12,
        categoryName: "International Motorcycle News"
    },
]
let PagePosition = [
    {
        id: 1,
        PositionName: "main_menu",
        PositionNameShow: "Menu",
    },
    {
        id: 2,
        PositionName: "footer",
        PositionNameShow: "Footer"
    },
    {
        id: 3,
        PositionName: "other",
        PositionNameShow: "Other"
    },
]
let product_size = [
    {
        id: 1,
        SizeName: 'XLL'
    },
    {
        id: 2,
        SizeName: 'XL'
    },
    {
        id: 3,
        SizeName: 'Large'
    },
    {
        id: 4,
        SizeName: 'Medium'
    },
    {
        id: 5,
        SizeName: 'Small'
    }
]

let AllBrandArray: any[] = [];

const newBikeSpecFields = [
    { name: "newprice", label: "Price" },
    { name: "newengine", label: "Engine" },
    { name: "newboreAndStroke", label: "Bore & Stroke" },
    { name: "newclutch", label: "Clutch" },
    { name: "newstarting", label: "Starting" },
    { name: "newdimention", label: "Dimension" },
    { name: "newpetrolCapacity", label: "Petrol Capacity" },
    { name: "newdisplacement", label: "Displacement" },
    { name: "newcompressionRatio", label: "Compression Ratio" },
    { name: "newtransmission", label: "Transmission" },
    { name: "newframe", label: "Frame" },
    { name: "newgroundClearance", label: "Ground Clearance" },
    { name: "newtyreBack", label: "Tyre Back" },
    { name: "newtyreFront", label: "Tyre Front" },
    { name: "newdryWeight", label: "Dry Weight" }
];

const electricBikeSpecFields = [
    { name: "newprice", label: "Price" },
    { name: "newdimention", label: "Type" },
    { name: "newengine", label: "Engine" },
    { name: "newboreAndStroke", label: "Battery" },
    { name: "newframe", label: "Head Light" },
    { name: "newpetrolCapacity", label: "Range Per Charge" },
    { name: "newstarting", label: "Speed" },
    { name: "newgroundClearance", label: "Motor" },
    { name: "newclutch", label: "Wheel" },
    { name: "newdryWeight", label: "Tyre Size" },
    { name: "newtransmission", label: "Shock Absorption" },
    { name: "newtyreBack", label: "Brake (Front/Rear)" },
    { name: "newtyreFront", label: "Charge Time" },
    { name: "newdisplacement", label: "Battery Type" },
    { name: "newcompressionRatio", label: "Frame" },
];

const emptyNewBikeFaq = { question: '', answer: '' };

const emptyAuthorData = {
    name: '',
    slug: '',
    email: '',
    phone: '',
    designation: '',
    company: '',
    bio: '',
    profileImage: '',
    facebookUrl: '',
    twitterUrl: '',
    linkedinUrl: '',
    instagramUrl: '',
    websiteUrl: '',
    metaTitle: '',
    metaDescription: '',
    isActive: true,
};

const slugifyAuthor = (value: string) => value
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const normalizeYoutubeUrls = (value: string[] | string | null | undefined) => {
    if (Array.isArray(value)) {
        return value.filter(url => typeof url === 'string' && url.trim()).map(url => url.trim());
    }

    if (typeof value === 'string') {
        return value
            .split(/[\n,]+/)
            .map(url => url.trim())
            .filter(Boolean);
    }

    return [];
};

const toBooleanFlag = (value: any) => value === true || value === 'true' || value === 1 || value === '1';

const DashboardFormHeader = ({
    eyebrow,
    title,
    subtitle,
    onBack,
}: {
    eyebrow: string;
    title: string;
    subtitle: string;
    onBack: () => void;
}) => (
    <div className={styles.formHeader}>
        <button type="button" className={styles.a} onClick={onBack} aria-label="Go back">
            <ArrowBackIosIcon className={styles.icon} />
        </button>
        <div className={styles.topText}>
            <p className={styles.eyebrow}>{eyebrow}</p>
            <p className={styles.heading}>{title}</p>
            <p className={styles.subheading}>{subtitle}</p>
        </div>
    </div>
);

const DashboardSection = ({
    title,
    hint,
    children,
}: {
    title: string;
    hint: string;
    children: React.ReactNode;
}) => (
    <div className={styles.sectionCard}>
        <div className={styles.sectionHeader}>
            <p className={styles.sectionTitle}>{title}</p>
            <p className={styles.sectionHint}>{hint}</p>
        </div>
        {children}
    </div>
);

const DashboardField = ({
    label,
    htmlFor,
    children,
}: {
    label: string;
    htmlFor: string;
    children: React.ReactNode;
}) => (
    <div className={styles.fieldGroup}>
        <label htmlFor={htmlFor} className={styles.label}>{label}</label>
        <div className={styles.fieldControl}>
            {children}
        </div>
    </div>
);


//////////////////////////////////////////////// EDIT USED BIKE
const EditUsedBikeForm = () => {

    const cities = usePakistanCities();
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [imageArr, setImageArr] = useState([])
    const [newtitle, setTitle] = useState('');
    const [newdescription, setDescription] = useState('');
    const [newprice, setPrice] = useState('');
    const [newvideoUrl, setVideoUrl] = useState('');
    const [newsellerName, setSellerName] = useState('');
    const [mobile, setMobile] = useState('');
    const [tag, setTag] = useState('');
    const [isLoading, setIsLoading] = useState(true)
    const [loadError, setLoadError] = useState('')
    const [bikeData, setBikeData] = useState<any>();
    const [attributes, setAttributes] = useState<Record<string,any>>(() => readUsedBikeAttributes());

    const { slug, slug1 } = useParams();
    const searchParams = useSearchParams();
    const pageFromUrl = searchParams.get("page") || "1";
    let id = slug1
    const router = useRouter()

    useEffect(() => {
        if (id) fetchUsedBikeById(id);
    }, [id]);

    const fetchUsedBikeById = async (id: any) => {
        setIsLoading(true)
        setLoadError('');
        try {
        const getData = await getSinglebikesDetail(id);
        if (getData && getData.add) {
            const bike = getData?.add;
            setTitle(bike.title)
            setDescription(bike.description)
            setPrice(bike.price)
            setVideoUrl(bike.videoUrl)
            setMobile(bike.mobileNumber)
            setSellerName(bike.sellerName)
            setTag(bike.tag || '')
            setBikeData(bike);
            setAttributes(readUsedBikeAttributes(bike));
            setImageArr(bike?.images || []);
            setIsLoading(false)
            return
        }
        else {
            setLoadError('Unable to load this ad. Please retry.')
        }
        } catch { setLoadError('Unable to load this ad. Please retry.'); }
        finally { setIsLoading(false); }
    };

    const handleChange = (field: any, value: any) => {
        if (field === 'title') {
            setTitle(value);
        } else if (field === 'description') {
            setDescription(value);
        } else if (field === 'price') {
            setPrice(value);
        } else if (field === 'videoUrl') {
            setVideoUrl(value);
        } else if (field === 'sellerName') {
            setSellerName(value);
        } else if (field === 'mobile') {
            setMobile(value);
        } else if (field === 'tag') {
            setTag(value);
        }
    };

    const handleImageDelete = (index: number) => {
        const updatedImages = imageArr.filter((_, i) => i !== index);
        const updatedFiles = imageFiles.filter((_, i) => i !== index);
        setImageArr(updatedImages);
        setImageFiles(updatedFiles);
    };

    function uploadImage(event: any) {
        setIsLoading(true)
        const reader = new FileReader()
        reader.readAsDataURL(event.target.files[0])

        reader.onload = (event: any) => {

            const imgElement: any = document.createElement("img");
            imgElement.src = reader.result;

            imgElement.onload = async (e: any) => {

                const canvas = document.createElement("canvas");
                const max_width = 1400;

                const scaleSize = Math.min(max_width / e.target.width, 1);
                canvas.width = Math.round(e.target.width * scaleSize);
                canvas.height = Math.round(e.target.height * scaleSize);

                const ctx: any = canvas.getContext("2d")
                ctx.drawImage(e.target, 0, 0, canvas.width, canvas.height)

                const srcEncoded = ctx.canvas.toDataURL("image/jpeg", 0.82)
                let obj = { file: srcEncoded, folder: 'other' }

                let imgRes: any = await uplaodImageFunc(obj)

                let _imageArr: any = [...imageArr]
                _imageArr.push(imgRes.secure_url)
                setImageArr(_imageArr)
                setIsLoading(false)
                console.log('imgRes', imgRes)
            }

        }
    }

    const goBack = () => {
        router.push(`/ebike-panel/dashboard/view-classified-ads?page=${pageFromUrl}`)
    }

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        const invalidChars = /[\/,?#$!+]/;

        if (!newtitle || newtitle.length < 2) {
            alert("Please add title")
            return
        }
        else if (invalidChars.test(newtitle)) {
            alert("Please remove special characters.");
            return;
        }
        else if (!newdescription || newdescription.length < 4) {
            alert("Description should contain 4 or more characters")
            return
        }
        else if (!newprice) {
            alert("Please add correct price")
            return
        }
        else if (!newsellerName || newsellerName.length < 2) {
            alert("Please write correct seller Name")
            return
        }
        // else if (!mobile || mobile.length != 11 || !numericOnly(mobile)) {
        //     alert("Please write correct mobile number")
        //     return
        // }
        // else if (imageArr.length < 0) {
        //     alert('Please select min(1) image')
        //     return
        // }

        let optionalDetails: Record<string,any>;
        try { optionalDetails = serializeUsedBikeAttributes(attributes); }
        catch(error) { alert(error instanceof Error ? error.message : 'Please check bike details.'); return; }
        const confirmedPrice = confirmUsedBikePrice(newprice);
        if (!confirmedPrice) return;

        let _phone = mobile
        while (_phone.charAt(0) === '0') {
            _phone = _phone.substring(1);
        }
        const obj = {
            title: newtitle,
            description: newdescription,
            ...confirmedPrice,
            videoUrl: newvideoUrl,
            sellerName: newsellerName,
            mobileNumber: mobile,
            tag,
            images: imageArr,
            brandId: bikeData.brandId,
            ...optionalDetails,
            cc: attributes.powerType === 'electric' ? null : bikeData.cc || null,
            cityId: bikeData.cityId,
            requestedForFeatured: bikeData?.requestedForFeatured,
            yearId: bikeData.yearId,
            uid: bikeData.uid
        }

        const res = await UpdateUsedBikeById(id, obj)
        if (res?.success) {
            alert('Updated Successfully')
            router.push(`/ebike-panel/dashboard/view-classified-ads?page=${pageFromUrl}`)
        }
        else {
            alert(res?.message || 'Unable to update the ad.')
        }
    };

    return (
        <div className={styles.main_blog_box}>
            {
                !isLoading && bikeData ?
                    <form onSubmit={handleSubmit} className={styles.main}>
                        <DashboardFormHeader
                            eyebrow="Marketplace Editor"
                            title="Edit Classified Ad"
                            subtitle="Refresh the listing details, seller profile, and media in a cleaner admin workspace."
                            onBack={goBack}
                        />

                        <div className={styles.contentGrid}>
                            <div className={styles.mainColumn}>
                                <DashboardSection
                                    title="Listing Details"
                                    hint="Keep the ad title sharp, the description easy to scan, and the pricing clear."
                                >
                                    <DashboardField label="Title" htmlFor="title">
                                        <input id="title" name="title" value={newtitle} onChange={(e) => handleChange('title', e.target.value)} className={styles.input} />
                                    </DashboardField>

                                    <DashboardField label="Description" htmlFor="description">
                                        <textarea id="description" name="description" value={newdescription} onChange={(e) => handleChange('description', e.target.value)} className={styles.textarea} />
                                    </DashboardField>

                                    <DashboardField label="Tags" htmlFor="tag">
                                        <textarea
                                            id="tag"
                                            name="tag"
                                            value={tag}
                                            onChange={(e) => handleChange('tag', e.target.value)}
                                            className={styles.textarea}
                                            placeholder="electric,bike,karachi"
                                        />
                                    </DashboardField>
                                </DashboardSection>

                                <DashboardSection title="Bike attributes" hint="Backfill only verified details. Unknown fields may be left blank; existing URLs stay unchanged.">
                                    <div className={styles.inlineGrid}>
                                      <DashboardField label="Brand" htmlFor="edit-used-brand">
                                        <select id="edit-used-brand" className={styles.input} value={bikeData?.brandId || ''} onChange={e=>{setBikeData({...bikeData,brandId:e.target.value});if(String(e.target.value)!==String(bikeData?.brandId))setAttributes({...attributes,modelName:'',modelId:''});}}>
                                          <option value="">Not provided</option>{BrandArr.map(b=><option key={b.id} value={b.id}>{b.brandName}</option>)}
                                          {bikeData?.brandId && !BrandArr.some(b=>String(b.id)===String(bikeData.brandId)) && <option value={bikeData.brandId}>Current brand #{bikeData.brandId}</option>}
                                        </select>
                                      </DashboardField>
                                      <DashboardField label="City in Pakistan" htmlFor="edit-used-city">
                                        <select id="edit-used-city" className={styles.input} value={bikeData?.cityId || ''} onChange={e=>{setBikeData({...bikeData,cityId:e.target.value});if(String(e.target.value)!==String(bikeData?.cityId))setAttributes({...attributes,area:''});}}>
                                          <option value="">Not provided</option>{cities.map(c=><option key={c.id} value={c.id}>{c.city_name}</option>)}
                                        </select>
                                      </DashboardField>
                                      <DashboardField label="Model year" htmlFor="edit-used-year">
                                        <select id="edit-used-year" className={styles.input} value={bikeData?.yearId || ''} onChange={e=>setBikeData({...bikeData,yearId:e.target.value})}>
                                          <option value="">Not provided</option>{YearArr.map(y=><option key={y.id} value={y.id}>{y.year}</option>)}
                                        </select>
                                      </DashboardField>
                                      {attributes.powerType !== 'electric' && <DashboardField label="Engine CC" htmlFor="edit-used-cc"><input id="edit-used-cc" type="number" min="1" max="10000" className={styles.input} value={bikeData?.cc || ''} onChange={e=>setBikeData({...bikeData,cc:e.target.value})}/></DashboardField>}
                                    </div>
                                    <UsedBikeAttributesFields admin value={attributes} onChange={setAttributes} brandId={bikeData?.brandId} cityId={bikeData?.cityId} />
                                </DashboardSection>

                                <DashboardSection title="Availability & sold status" hint="Confirm the result of your call with the seller. You can update old ads here after 90 days as well.">
                                    <RenewAd admin ad={bikeData} onRenew={changes => setBikeData((current: any) => ({ ...current, ...changes }))}/>
                                </DashboardSection>

                                <DashboardSection
                                    title="Seller Information"
                                    hint="These contact fields help keep the ad credible and ready for follow-up."
                                >
                                    <div className={styles.mediaSummary}>
                                        <div>
                                            <span className={styles.summaryLabel}>Listing Price</span>
                                            <span className={styles.summaryValue}>{newprice ? `PKR ${newprice}` : "Not set"}</span>
                                        </div>
                                        <div>
                                            <span className={styles.summaryLabel}>Images</span>
                                            <span className={styles.summaryValue}>{imageArr.length}/4 attached</span>
                                        </div>
                                    </div>

                                    <div className={styles.inlineGrid}>
                                        <DashboardField label="Price (PKR)" htmlFor="price">
                                            <input id="price" name="price" value={newprice} onChange={(e) => handleChange('price', e.target.value)} className={styles.input} />
                                        </DashboardField>

                                        <DashboardField label="Video URL" htmlFor="videoUrl">
                                            <input id="videoUrl" name="videoUrl" value={newvideoUrl} onChange={(e) => handleChange('videoUrl', e.target.value)} className={styles.input} />
                                        </DashboardField>

                                        <DashboardField label="Seller Name" htmlFor="sellerName">
                                            <input id="sellerName" name="sellerName" value={newsellerName} onChange={(e) => handleChange('sellerName', e.target.value)} className={styles.input} />
                                        </DashboardField>

                                        <DashboardField label="Seller Mobile" htmlFor="sellerMobile">
                                            <input id="sellerMobile" name="sellerMobile" value={mobile} onChange={(e) => handleChange('mobile', e.target.value)} className={styles.input} />
                                        </DashboardField>
                                    </div>
                                </DashboardSection>
                            </div>

                            <div className={styles.sideColumn}>
                                <DashboardSection
                                    title="Listing Media"
                                    hint="Add up to four images and remove outdated visuals directly from here."
                                >
                                    <div className={styles.imageUploader}>
                                        {imageArr.length < 4 && (
                                            <input type="file" accept="image/*" multiple onChange={(e) => uploadImage(e)} className={styles.fileInput} />
                                        )}
                                        <p className={styles.uploaderHint}>Recommended: clear front, side, dashboard, and condition photos.</p>
                                    </div>

                                    <div className={styles.imagePreview}>
                                        {imageArr.map((img, index) => (
                                            <div key={index} className={styles.imageCard}>
                                                <img src={cloudinaryLoader(img, 400, 'auto')} alt={`Preview ${index + 1}`} />
                                                <button type="button" className={styles.removeImage} onClick={() => handleImageDelete(index)}>×</button>
                                            </div>
                                        ))}
                                    </div>
                                </DashboardSection>
                            </div>
                        </div>

                        <div className={styles.actionRow}>
                            <button type="submit" className={styles.button}>Update Bike</button>
                        </div>
                    </form>
                    : loadError ? <div role="alert"><p>{loadError}</p><button type="button" onClick={()=>fetchUsedBikeById(id)}>Retry</button></div> :
                    <div className={styles.load_main}>
                        <div className={styles.load_div}>
                            <Loader isLoading={isLoading} />
                        </div>
                    </div>
            }

        </div >
    );
};

///////////////////////////////////////////////// EDIT NEW BIKE
const EditNewBikeForm = () => {
    const [NewField, setNewField] = useState<any>({
        newbikeUrl: "",
        newboreAndStroke: "",
        newbrandId: "",
        newclutch: "",
        newcompressionRatio: "",
        newdescription: "",
        newdimentiuon: "",
        newdisplacement: "",
        newdryWeight: "",
        newengine: "",
        newfocus_keyword: "",
        newframe: "",
        newgroundClearance: "",
        newmeta_description: "",
        newmeta_title: "",
        newothers: "",
        newpetrolCapacity: "",
        newprice: "",
        newstarting: "",
        newtitle: "",
        newtransmission: "",
        newtyreBack: "",
        newtyreFront: "",
        newvideoUrl: "",
        newyoutubeUrls: [] as string[],
        newblogIds: ""
    })
    const [faqs, setFaqs] = useState([{ ...emptyNewBikeFaq }])
    const [youtubeUrlInput, setYoutubeUrlInput] = useState('');
    const [imageArr, setImageArr] = useState([])
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [AddcityId, setCityID] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const { slug, slug1 } = useParams()
    const [AllBrandsArr, setAllBrands] = useState<any>([])
    const [TabNum, setTabNum] = useState("1")
    let id = slug1
    const router = useRouter()
    useEffect(() => {
        const brandData = getSessionData("BrandsData")
        AllBrandArray = brandData
        fetchBrands()
        const url = new URL(window.location.href);
        const tab = url.searchParams.get("page");
        if (tab !== null) {
            setTabNum(tab)
        }
        if (id) fetchNewBikeByID(id);
    }, [id])

    const fetchBrands = async () => {
        setIsLoading(true)
        // const res = await getbrandData();
        if (AllBrandArray && AllBrandArray.length > 0) {
            setAllBrands(AllBrandArray);
        } else {
            setAllBrands(BrandArr);
        }
        setIsLoading(false)
    }

    const fetchNewBikeByID = async (id: any) => {
        setIsLoading(true);
        const getData = await getnewBikedetailsData(id);

        if (getData && getData[0].bike) {
            const bike = getData[0].bike;
            setCityID(bike.cityId)
            const { uid, createdAt, images, newbike_comments, newbike_ratings, new_bike_faqs, updatedAt, cityId, id, ...cleandData } = bike
            const transformedData: any = {};
            Object.keys(cleandData).forEach((key) => {
                transformedData["new" + key] = key === "youtubeUrls"
                    ? normalizeYoutubeUrls(bike[key])
                    : bike[key] || "";
            });
            transformedData.uid = bike.uid || "";
            console.log("data", transformedData)


            setNewField(transformedData);
            setImageArr(bike?.images);
            setFaqs(new_bike_faqs?.length > 0 ? new_bike_faqs.map((faq: any) => ({
                question: faq.question || '',
                answer: faq.answer || ''
            })) : [{ ...emptyNewBikeFaq }]);
        }

        setIsLoading(false);
    };

    const handleChange = (field: any, value: any) => {
        setNewField((prev: any) => ({
            ...prev,
            [field]: value
        }));
    };

    const handleYoutubeUrlAdd = () => {
        const url = youtubeUrlInput.trim();

        if (!url) {
            return;
        }

        setNewField((prev: any) => ({
            ...prev,
            newyoutubeUrls: [...normalizeYoutubeUrls(prev.newyoutubeUrls), url]
        }));
        setYoutubeUrlInput('');
    };

    const handleYoutubeUrlDelete = (index: number) => {
        setNewField((prev: any) => ({
            ...prev,
            newyoutubeUrls: normalizeYoutubeUrls(prev.newyoutubeUrls).filter((_, urlIndex) => urlIndex !== index)
        }));
    };

    const handleFaqChange = (index: number, field: 'question' | 'answer', value: string) => {
        setFaqs(prev => prev.map((faq, faqIndex) => (
            faqIndex === index ? { ...faq, [field]: value } : faq
        )));
    };

    const addFaqRow = () => {
        setFaqs(prev => [...prev, { ...emptyNewBikeFaq }]);
    };

    const removeFaqRow = (index: number) => {
        setFaqs(prev => prev.length > 1 ? prev.filter((_, faqIndex) => faqIndex !== index) : [{ ...emptyNewBikeFaq }]);
    };

    const handleImageDelete = (index: number) => {
        const updatedImages = imageArr.filter((_, i) => i !== index);
        const updatedFiles = imageFiles.filter((_, i) => i !== index);
        setImageArr(updatedImages);
        setImageFiles(updatedFiles);
    };

    function uploadImage(event: any) {
        setIsLoading(true)
        const reader = new FileReader()
        reader.readAsDataURL(event.target.files[0])

        reader.onload = (event: any) => {

            const imgElement: any = document.createElement("img");
            imgElement.src = reader.result;

            imgElement.onload = async (e: any) => {

                const canvas = document.createElement("canvas");
                const max_width = 1400;

                const scaleSize = Math.min(max_width / e.target.width, 1);
                canvas.width = Math.round(e.target.width * scaleSize);
                canvas.height = Math.round(e.target.height * scaleSize);

                const ctx: any = canvas.getContext("2d")
                ctx.drawImage(e.target, 0, 0, canvas.width, canvas.height)

                const srcEncoded = ctx.canvas.toDataURL("image/jpeg", 0.82)
                let obj = { file: srcEncoded, folder: 'other' }

                let imgRes: any = await uplaodImageFunc(obj)

                let _imageArr: any = [...imageArr]
                _imageArr.push(imgRes.secure_url)
                setImageArr(_imageArr)
                setIsLoading(false)
                console.log('imgRes', imgRes)
            }

        }
    }

    const handleSubmit = async (e: any) => {
        e.preventDefault();

        // const invalidChars = /[\/,?#$!+]/;

        const userCookie = jsCookie.get("userData_ebike_panel");
        const userData = JSON.parse(userCookie);
        const UserId = userData?.uid;
        console.log(UserId)

        const obj = {
            ...NewField,
        };
        const finalData = {
            bikeUrl: obj?.newbikeUrl,
            boreAndStroke: obj?.newboreAndStroke,
            brandId: obj?.newbrandId,
            cityId: AddcityId,
            clutch: obj?.newclutch,
            compressionRatio: obj?.newcompressionRatio,
            description: obj?.newdescription,
            dimentiuon: obj?.newdimention,
            displacement: obj?.newdisplacement,
            dryWeight: obj?.newdryWeight,
            engine: obj?.newengine,
            focus_keyword: obj?.newfocus_keyword,
            frame: obj?.newframe,
            groundClearance: obj?.newgroundClearance,
            images: imageArr,
            meta_description: obj?.newmeta_description,
            meta_title: obj?.newmeta_title,
            others: obj?.newothers,
            petrolCapacity: obj?.newpetrolCapacity,
            price: obj?.newprice,
            starting: obj?.newstarting,
            title: obj?.newtitle,
            transmission: obj?.newtransmission,
            tyreBack: obj?.newtyreBack,
            tyreFront: obj?.newtyreFront,
            uid: UserId,
            videoUrl: obj?.newvideoUrl,
            youtubeUrls: normalizeYoutubeUrls(obj?.newyoutubeUrls),
            blogIds: obj?.newblogIds,
            faqs: faqs.filter(faq => faq.question.trim() && faq.answer.trim())
        }

        const res = await UpdateNewBikeById(slug1, finalData);
        if (res && res.success && res.info == "Bike updated") {
            alert("Bike Updated Successfully")
            router.push(`/ebike-panel/dashboard/all-new-bikes?page=${TabNum}`)
        }
        else {
            alert('Something is Wrong!')
        }
    }

    const handleBrandChange = (e: any) => {
        const brandId = e.target.value;
        setNewField((prev: any) => ({
            ...prev,
            newbrandId: brandId
        }));
    };

    const GetBrandName = (id: any) => {
        const GetbrandObject: any = AllBrandsArr.find((item: any) => item.id === id)
        return GetbrandObject?.brandName
    }

    const goBack = () => {
        router.push(`/ebike-panel/dashboard/all-new-bikes?page=${TabNum}`)
    }

    return (
        <div className={styles.main_blog_box}>
            {
                !isLoading ?
                    <form onSubmit={handleSubmit} className={styles.main}>
                        <DashboardFormHeader
                            eyebrow="Inventory Editor"
                            title="Edit New Bike"
                            subtitle="Manage overview, specs, media, and SEO content from a cleaner product editing layout."
                            onBack={goBack}
                        />

                        <div className={styles.contentGrid}>
                            <div className={styles.mainColumn}>
                                <DashboardSection
                                    title="Overview"
                                    hint="Keep the title, URL, and description aligned with the public product page."
                                >
                                    <DashboardField label="Title" htmlFor="title">
                                        <input id="title" name="title" value={NewField?.newtitle} onChange={(e) => handleChange('newtitle', e.target.value)} className={styles.input} />
                                    </DashboardField>

                                    <DashboardField label="Unique URL" htmlFor="bikeUrl">
                                        <input id="bikeUrl" name="bikeUrl" value={NewField?.newbikeUrl} onChange={(e) => handleChange('newbikeUrl', e.target.value)} className={styles.input} />
                                    </DashboardField>

                                    <DashboardField label="Related Blog IDs" htmlFor="blogIds">
                                        <input id="blogIds" name="blogIds" value={NewField?.newblogIds || ""} onChange={(e) => handleChange('newblogIds', e.target.value)} className={styles.input} placeholder="12,45,88" />
                                    </DashboardField>

                                    <DashboardField label="Description" htmlFor="newBikeDescription">
                                        <div className={styles.editorWrap}>
                                            <FloaraTextarea
                                                value={NewField.newdescription}
                                                onChange={(e: any) => handleChange('newdescription', e)}
                                            />
                                        </div>
                                    </DashboardField>
                                </DashboardSection>

                                <DashboardSection
                                    title="Technical Specifications"
                                    hint="Use concise, searchable values so the bike detail page stays easy to compare."
                                >
                                    <div className={styles.inlineGrid}>
                                        {newBikeSpecFields.map(({ name, label }) => (
                                            <DashboardField key={name} label={label} htmlFor={name}>
                                                <input
                                                    id={name}
                                                    name={name}
                                                    value={(NewField as any)[name]}
                                                    onChange={(e) => handleChange(name, e.target.value)}
                                                    className={styles.input}
                                                />
                                            </DashboardField>
                                        ))}
                                    </div>
                                </DashboardSection>

                                <DashboardSection
                                    title="SEO & Additional Details"
                                    hint="These fields help with discoverability and allow you to add any remaining notes."
                                >
                                    <div className={styles.metaGrid}>
                                        <DashboardField label="Meta Title" htmlFor="meta_title">
                                            <textarea id="meta_title" name="meta_title" value={NewField.newmeta_title} onChange={(e) => handleChange('newmeta_title', e.target.value)} className={styles.textarea} />
                                        </DashboardField>
                                        <DashboardField label="Meta Description" htmlFor="meta_description">
                                            <textarea id="meta_description" name="meta_description" value={NewField?.newmeta_description} onChange={(e) => handleChange('newmeta_description', e.target.value)} className={styles.textarea} />
                                        </DashboardField>
                                        <DashboardField label="Focus Keyword" htmlFor="focus_keyword">
                                            <textarea id="focus_keyword" name="focus_keyword" value={NewField?.newfocus_keyword} onChange={(e) => handleChange('newfocus_keyword', e.target.value)} className={styles.textarea} />
                                        </DashboardField>
                                        <DashboardField label="Others" htmlFor="others">
                                            <textarea id="others" name="others" value={NewField?.newothers} onChange={(e) => handleChange('newothers', e.target.value)} className={styles.textarea} />
                                        </DashboardField>
                                    </div>
                                </DashboardSection>

                                <DashboardSection
                                    title="FAQs"
                                    hint="Add questions and answers that should appear on the bike detail page."
                                >
                                    <div className={styles.faqList}>
                                        {faqs.map((faq, index) => (
                                            <div key={index} className={styles.faqRow}>
                                                <DashboardField label={`Question ${index + 1}`} htmlFor={`faq-question-${index}`}>
                                                    <input
                                                        id={`faq-question-${index}`}
                                                        value={faq.question}
                                                        onChange={(e) => handleFaqChange(index, 'question', e.target.value)}
                                                        className={styles.input}
                                                    />
                                                </DashboardField>
                                                <DashboardField label={`Answer ${index + 1}`} htmlFor={`faq-answer-${index}`}>
                                                    <textarea
                                                        id={`faq-answer-${index}`}
                                                        value={faq.answer}
                                                        onChange={(e) => handleFaqChange(index, 'answer', e.target.value)}
                                                        className={styles.textarea}
                                                    />
                                                </DashboardField>
                                                <button type="button" className={styles.removeFaqButton} onClick={() => removeFaqRow(index)}>Remove FAQ</button>
                                            </div>
                                        ))}
                                        <button type="button" className={styles.ghostButton} onClick={addFaqRow}>Add FAQ</button>
                                    </div>
                                </DashboardSection>

                                <DashboardSection
                                    title="YouTube URLs"
                                    hint="Add review or walkaround video links for this bike."
                                >
                                    <DashboardField label="YouTube URLs" htmlFor="youtubeUrls">
                                        <div className={styles.youtubeUrlBox}>
                                            <div className={styles.youtubeUrlInputRow}>
                                                <input id="youtubeUrls" value={youtubeUrlInput} onChange={(e) => setYoutubeUrlInput(e.target.value)} className={styles.input} placeholder="Paste YouTube URL" />
                                                <button type="button" onClick={handleYoutubeUrlAdd} className={styles.youtubeAddButton}>Add</button>
                                            </div>
                                            <div className={styles.youtubeUrlList}>
                                                {normalizeYoutubeUrls(NewField.newyoutubeUrls).map((url, index) => (
                                                    <div key={`${url}-${index}`} className={styles.youtubeUrlItem}>
                                                        <span>{url}</span>
                                                        <button type="button" onClick={() => handleYoutubeUrlDelete(index)}>Delete</button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </DashboardField>
                                </DashboardSection>
                            </div>

                            <div className={styles.sideColumn}>
                                <DashboardSection
                                    title="Media & Publishing"
                                    hint="Update brand, video, and gallery assets without leaving the form."
                                >
                                    <div className={styles.mediaSummary}>
                                        <div>
                                            <span className={styles.summaryLabel}>Selected Brand</span>
                                            <span className={styles.summaryValue}>{GetBrandName(NewField?.newbrandId) || "Not selected"}</span>
                                        </div>
                                        <div>
                                            <span className={styles.summaryLabel}>Images</span>
                                            <span className={styles.summaryValue}>{imageArr.length}/4 attached</span>
                                        </div>
                                    </div>

                                    <DashboardField label="Brand" htmlFor="brand-select">
                                        <select id="brand-select" className={styles.selected} onChange={handleBrandChange} value={NewField?.newbrandId || ""}>
                                            <option value="" disabled>Select brand</option>
                                            {AllBrandsArr.map((e: any, index: any) => (
                                                <option key={index} value={e?.id} className={styles.options} style={{ fontSize: '16px' }}>
                                                    {e?.brandName}
                                                </option>
                                            ))}
                                        </select>
                                    </DashboardField>

                                    <DashboardField label="Video URL" htmlFor="videoUrl">
                                        <input id="videoUrl" name="videoUrl" value={NewField.newvideoUrl} onChange={(e) => handleChange('newvideoUrl', e.target.value)} className={styles.input} />
                                    </DashboardField>

                                    <div className={styles.imageUploader}>
                                        {imageArr.length < 4 && (
                                            <input type="file" accept="image/*" multiple onChange={(e) => uploadImage(e)} className={styles.fileInput} />
                                        )}
                                        <p className={styles.uploaderHint}>Use consistent studio shots or product images for a cleaner catalog page.</p>
                                    </div>

                                    <div className={styles.imagePreview}>
                                        {imageArr?.map((img, index) => (
                                            <div key={index} className={styles.imageCard}>
                                                <img src={cloudinaryLoader(img, 400, 'auto')} alt={`Preview ${index + 1}`} />
                                                <button type="button" className={styles.removeImage} onClick={() => handleImageDelete(index)}>×</button>
                                            </div>
                                        ))}
                                    </div>
                                </DashboardSection>
                            </div>
                        </div>

                        <div className={styles.actionRow}>
                            <button type="submit" className={styles.button}>Save Edit</button>
                        </div>
                    </form>
                    :
                    <div className={styles.load_main}>
                        <div className={styles.load_div}>
                            <Loader isLoading={isLoading} />
                        </div>
                    </div>
            }
        </div>
    );
};

///////////////////////////////////////////////// EDIT NEW BIKE
const EditElectricBikeForm = () => {
    const [NewField, setNewField] = useState<any>({
        newbikeUrl: "",
        newboreAndStroke: "",
        newbrandId: "",
        newclutch: "",
        newcompressionRatio: "",
        newdescription: "",
        newdimentiuon: "",
        newdisplacement: "",
        newdryWeight: "",
        newengine: "",
        newfocus_keyword: "",
        newframe: "",
        newgroundClearance: "",
        newmeta_description: "",
        newmeta_title: "",
        newothers: "",
        newpetrolCapacity: "",
        newprice: 0,
        newstarting: "",
        newtitle: "",
        newtransmission: "",
        newtyreBack: "",
        newtyreFront: "",
        newvideoUrl: "",
        newyoutubeUrls: [] as string[],
        newblogIds: ""
    })
    const [faqs, setFaqs] = useState([{ ...emptyNewBikeFaq }])
    const [youtubeUrlInput, setYoutubeUrlInput] = useState('');
    const [imageArr, setImageArr] = useState([])
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [AddcityId, setCityID] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [allBrands, setAllBrands] = useState([])

    const { slug, slug1 } = useParams()
    let id = slug1
    const router = useRouter()

    useEffect(() => {
        fetchBrands()
    }, [])

    async function fetchBrands() {
        const res = await getbrandData();
        console.log("Brands", res)
        if (res && res.length > 0) {
            setAllBrands(res);
        } else {
            setAllBrands([]);
        }
    }
    useEffect(() => {
        if (id) fetchNewBikeByID(id);
    }, [id])

    const fetchNewBikeByID = async (id: any) => {
        setIsLoading(true);
        const getData = await getnewBikedetailsData(id);

        if (getData && getData[0].bike) {
            const bike = getData[0].bike;
            setCityID(bike.cityId)
            const { uid, createdAt, images, newbike_comments, newbike_ratings, new_bike_faqs, updatedAt, cityId, id, ...cleandData } = bike
            const transformedData: any = {};
            Object.keys(cleandData).forEach((key) => {
                transformedData["new" + key] = key === "youtubeUrls"
                    ? normalizeYoutubeUrls(bike[key])
                    : key === "price"
                    ? bike[key] ?? 0
                    : bike[key] ?? "";

            });
            transformedData.uid = bike.uid || "";
            console.log("data", transformedData)


            setNewField(transformedData);
            setImageArr(bike?.images);
            setFaqs(new_bike_faqs?.length > 0 ? new_bike_faqs.map((faq: any) => ({
                question: faq.question || '',
                answer: faq.answer || ''
            })) : [{ ...emptyNewBikeFaq }]);
        }

        setIsLoading(false);
    };

    const handleChange = (field: any, value: any) => {
        setNewField((prev: any) => ({
            ...prev,
            [field]: value
        }));
    };

    const handleYoutubeUrlAdd = () => {
        const url = youtubeUrlInput.trim();

        if (!url) {
            return;
        }

        setNewField((prev: any) => ({
            ...prev,
            newyoutubeUrls: [...normalizeYoutubeUrls(prev.newyoutubeUrls), url]
        }));
        setYoutubeUrlInput('');
    };

    const handleYoutubeUrlDelete = (index: number) => {
        setNewField((prev: any) => ({
            ...prev,
            newyoutubeUrls: normalizeYoutubeUrls(prev.newyoutubeUrls).filter((_, urlIndex) => urlIndex !== index)
        }));
    };

    const handleFaqChange = (index: number, field: 'question' | 'answer', value: string) => {
        setFaqs(prev => prev.map((faq, faqIndex) => (
            faqIndex === index ? { ...faq, [field]: value } : faq
        )));
    };

    const addFaqRow = () => {
        setFaqs(prev => [...prev, { ...emptyNewBikeFaq }]);
    };

    const removeFaqRow = (index: number) => {
        setFaqs(prev => prev.length > 1 ? prev.filter((_, faqIndex) => faqIndex !== index) : [{ ...emptyNewBikeFaq }]);
    };

    const handleImageDelete = (index: number) => {
        const updatedImages = imageArr.filter((_, i) => i !== index);
        const updatedFiles = imageFiles.filter((_, i) => i !== index);
        setImageArr(updatedImages);
        setImageFiles(updatedFiles);
    };

    function uploadImage(event: any) {
        setIsLoading(true)
        const reader = new FileReader()
        reader.readAsDataURL(event.target.files[0])

        reader.onload = (event: any) => {

            const imgElement: any = document.createElement("img");
            imgElement.src = reader.result;

            imgElement.onload = async (e: any) => {

                const canvas = document.createElement("canvas");
                const max_width = 1400;

                const scaleSize = Math.min(max_width / e.target.width, 1);
                canvas.width = Math.round(e.target.width * scaleSize);
                canvas.height = Math.round(e.target.height * scaleSize);

                const ctx: any = canvas.getContext("2d")
                ctx.drawImage(e.target, 0, 0, canvas.width, canvas.height)

                const srcEncoded = ctx.canvas.toDataURL("image/jpeg", 0.82)
                let obj = { file: srcEncoded, folder: 'other' }

                let imgRes: any = await uplaodImageFunc(obj)

                let _imageArr: any = [...imageArr]
                _imageArr.push(imgRes.secure_url)
                setImageArr(_imageArr)
                setIsLoading(false)
                console.log('imgRes', imgRes)
            }

        }
    }

    const handleSubmit = async (e: any) => {
        e.preventDefault();

        // const invalidChars = /[\/,?#$!+]/;

        const userCookie = jsCookie.get("userData_ebike_panel");
        const userData = JSON.parse(userCookie);
        const UserId = userData?.uid;
        console.log(UserId)

        const obj = {
            ...NewField,
        };
        const finalData = {
            bikeUrl: obj?.newbikeUrl,
            boreAndStroke: obj?.newboreAndStroke,
            brandId: obj?.newbrandId,
            cityId: AddcityId,
            clutch: obj?.newclutch,
            compressionRatio: obj?.newcompressionRatio,
            description: obj?.newdescription,
            dimentiuon: obj?.newdimention,
            displacement: obj?.newdisplacement,
            dryWeight: obj?.newdryWeight,
            engine: obj?.newengine,
            focus_keyword: obj?.newfocus_keyword,
            frame: obj?.newframe,
            groundClearance: obj?.newgroundClearance,
            images: imageArr,
            meta_description: obj?.newmeta_description,
            meta_title: obj?.newmeta_title,
            others: obj?.newothers,
            petrolCapacity: obj?.newpetrolCapacity,
            price: obj?.newprice,
            starting: obj?.newstarting,
            title: obj?.newtitle,
            transmission: obj?.newtransmission,
            tyreBack: obj?.newtyreBack,
            tyreFront: obj?.newtyreFront,
            uid: UserId,
            videoUrl: obj?.newvideoUrl,
            youtubeUrls: normalizeYoutubeUrls(obj?.newyoutubeUrls),
            blogIds: obj?.newblogIds,
            faqs: faqs.filter(faq => faq.question.trim() && faq.answer.trim())
        }

        console.log("data", obj, finalData);

        const res = await UpdateNewBikeById(slug1, finalData);
        if (res && res.success && res.info == "Bike updated") {
            alert("Updated Successfully")
            router.push('/ebike-panel/dashboard/all-electric-bikes')
        }
        else {
            alert('Something is Wrong!')
        }
    }

    const handleBrandChange = (e: any) => {
        const brandId = e.target.value;
        setNewField((prev: any) => ({
            ...prev,
            newbrandId: brandId
        }));
    };

    const GetBrandName = (id: any) => {
        const GetbrandObject: any = allBrands.find((item: any) => item.id === id)
        return GetbrandObject?.brandName
    }

    const goBack = () => {
        router.push('/ebike-panel/dashboard/all-electric-bikes')
    }

    return (
        <div className={styles.main_blog_box}>
            {
                !isLoading ?
                    <form onSubmit={handleSubmit} className={styles.main}>
                        <DashboardFormHeader
                            eyebrow="Electric Inventory"
                            title="Edit Electric Bike"
                            subtitle="Refine product storytelling, EV specs, and media in a more polished dashboard form."
                            onBack={goBack}
                        />

                        <div className={styles.contentGrid}>
                            <div className={styles.mainColumn}>
                                <DashboardSection
                                    title="Overview"
                                    hint="Keep product naming, URL structure, and description aligned with the EV catalog."
                                >
                                    <DashboardField label="Title" htmlFor="electric-title">
                                        <input id="electric-title" name="title" value={NewField?.newtitle} onChange={(e) => handleChange('newtitle', e.target.value)} className={styles.input} />
                                    </DashboardField>

                                    <DashboardField label="Unique URL" htmlFor="electric-bikeUrl">
                                        <input id="electric-bikeUrl" name="bikeUrl" value={NewField?.newbikeUrl} onChange={(e) => handleChange('newbikeUrl', e.target.value)} className={styles.input} />
                                    </DashboardField>

                                    <DashboardField label="Related Blog IDs" htmlFor="electric-blogIds">
                                        <input id="electric-blogIds" name="blogIds" value={NewField?.newblogIds || ""} onChange={(e) => handleChange('newblogIds', e.target.value)} className={styles.input} placeholder="12,45,88" />
                                    </DashboardField>

                                    <DashboardField label="Description" htmlFor="electric-description">
                                        <div className={styles.editorWrap}>
                                            <FloaraTextarea
                                                value={NewField.newdescription}
                                                onChange={(e: any) => handleChange('newdescription', e)}
                                            />
                                        </div>
                                    </DashboardField>
                                </DashboardSection>

                                <DashboardSection
                                    title="Electric Specifications"
                                    hint="Highlight the EV-specific features that buyers compare most often."
                                >
                                    <div className={styles.inlineGrid}>
                                        {electricBikeSpecFields.map(({ name, label }) => (
                                            <DashboardField key={name} label={label} htmlFor={name}>
                                                <input
                                                    id={name}
                                                    name={name}
                                                    value={(NewField as any)[name]}
                                                    onChange={(e) => handleChange(name, e.target.value)}
                                                    className={styles.input}
                                                />
                                            </DashboardField>
                                        ))}
                                    </div>
                                </DashboardSection>

                                <DashboardSection
                                    title="SEO & Additional Details"
                                    hint="Complete search metadata and keep any overflow notes organized."
                                >
                                    <div className={styles.metaGrid}>
                                        <DashboardField label="Meta Title" htmlFor="electric-meta_title">
                                            <textarea id="electric-meta_title" name="meta_title" value={NewField.newmeta_title} onChange={(e) => handleChange('newmeta_title', e.target.value)} className={styles.textarea} />
                                        </DashboardField>
                                        <DashboardField label="Meta Description" htmlFor="electric-meta_description">
                                            <textarea id="electric-meta_description" name="meta_description" value={NewField?.newmeta_description} onChange={(e) => handleChange('newmeta_description', e.target.value)} className={styles.textarea} />
                                        </DashboardField>
                                        <DashboardField label="Focus Keyword" htmlFor="electric-focus_keyword">
                                            <textarea id="electric-focus_keyword" name="focus_keyword" value={NewField?.newfocus_keyword} onChange={(e) => handleChange('newfocus_keyword', e.target.value)} className={styles.textarea} />
                                        </DashboardField>
                                        <DashboardField label="Others" htmlFor="electric-others">
                                            <textarea id="electric-others" name="others" value={NewField?.newothers} onChange={(e) => handleChange('newothers', e.target.value)} className={styles.textarea} />
                                        </DashboardField>
                                    </div>
                                </DashboardSection>

                                <DashboardSection
                                    title="FAQs"
                                    hint="Add questions and answers that should appear on the bike detail page."
                                >
                                    <div className={styles.faqList}>
                                        {faqs.map((faq, index) => (
                                            <div key={index} className={styles.faqRow}>
                                                <DashboardField label={`Question ${index + 1}`} htmlFor={`electric-faq-question-${index}`}>
                                                    <input
                                                        id={`electric-faq-question-${index}`}
                                                        value={faq.question}
                                                        onChange={(e) => handleFaqChange(index, 'question', e.target.value)}
                                                        className={styles.input}
                                                    />
                                                </DashboardField>
                                                <DashboardField label={`Answer ${index + 1}`} htmlFor={`electric-faq-answer-${index}`}>
                                                    <textarea
                                                        id={`electric-faq-answer-${index}`}
                                                        value={faq.answer}
                                                        onChange={(e) => handleFaqChange(index, 'answer', e.target.value)}
                                                        className={styles.textarea}
                                                    />
                                                </DashboardField>
                                                <button type="button" className={styles.removeFaqButton} onClick={() => removeFaqRow(index)}>Remove FAQ</button>
                                            </div>
                                        ))}
                                        <button type="button" className={styles.ghostButton} onClick={addFaqRow}>Add FAQ</button>
                                    </div>
                                </DashboardSection>

                                <DashboardSection
                                    title="YouTube URLs"
                                    hint="Add review or walkaround video links for this electric bike."
                                >
                                    <DashboardField label="YouTube URLs" htmlFor="electric-youtubeUrls">
                                        <div className={styles.youtubeUrlBox}>
                                            <div className={styles.youtubeUrlInputRow}>
                                                <input id="electric-youtubeUrls" value={youtubeUrlInput} onChange={(e) => setYoutubeUrlInput(e.target.value)} className={styles.input} placeholder="Paste YouTube URL" />
                                                <button type="button" onClick={handleYoutubeUrlAdd} className={styles.youtubeAddButton}>Add</button>
                                            </div>
                                            <div className={styles.youtubeUrlList}>
                                                {normalizeYoutubeUrls(NewField.newyoutubeUrls).map((url, index) => (
                                                    <div key={`${url}-${index}`} className={styles.youtubeUrlItem}>
                                                        <span>{url}</span>
                                                        <button type="button" onClick={() => handleYoutubeUrlDelete(index)}>Delete</button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </DashboardField>
                                </DashboardSection>
                            </div>

                            <div className={styles.sideColumn}>
                                <DashboardSection
                                    title="Media & Publishing"
                                    hint="Keep the EV brand, supporting video, and product gallery updated together."
                                >
                                    <div className={styles.mediaSummary}>
                                        <div>
                                            <span className={styles.summaryLabel}>Selected Brand</span>
                                            <span className={styles.summaryValue}>{GetBrandName(NewField?.newbrandId) || "Not selected"}</span>
                                        </div>
                                        <div>
                                            <span className={styles.summaryLabel}>Images</span>
                                            <span className={styles.summaryValue}>{imageArr.length}/4 attached</span>
                                        </div>
                                    </div>

                                    {allBrands?.length > 0 ? (
                                        <DashboardField label="Brand" htmlFor="electric-brand-select">
                                            <select id="electric-brand-select" className={styles.selected} onChange={handleBrandChange} value={NewField?.newbrandId || ""}>
                                                <option value="" disabled>Select brand</option>
                                                {allBrands.map((e: any, index: any) => (
                                                    <option key={index} value={e?.id} className={styles.options} style={{ fontSize: '16px' }}>
                                                        {e?.brandName}
                                                    </option>
                                                ))}
                                            </select>
                                        </DashboardField>
                                    ) : null}

                                    <DashboardField label="Video URL" htmlFor="electric-videoUrl">
                                        <input id="electric-videoUrl" name="videoUrl" value={NewField.newvideoUrl} onChange={(e) => handleChange('newvideoUrl', e.target.value)} className={styles.input} />
                                    </DashboardField>

                                    <div className={styles.imageUploader}>
                                        {imageArr.length < 4 && (
                                            <input type="file" accept="image/*" multiple onChange={(e) => uploadImage(e)} className={styles.fileInput} />
                                        )}
                                        <p className={styles.uploaderHint}>Prioritize product angles that show battery area, design lines, and dashboard details.</p>
                                    </div>

                                    <div className={styles.imagePreview}>
                                        {imageArr?.map((img, index) => (
                                            <div key={index} className={styles.imageCard}>
                                                <img src={cloudinaryLoader(img, 400, 'auto')} alt={`Preview ${index + 1}`} />
                                                <button type="button" className={styles.removeImage} onClick={() => handleImageDelete(index)}>×</button>
                                            </div>
                                        ))}
                                    </div>
                                </DashboardSection>
                            </div>
                        </div>

                        <div className={styles.actionRow}>
                            <button type="submit" className={styles.button}>Save Edit</button>
                        </div>
                    </form>
                    :
                    <div className={styles.load_main}>
                        <div className={styles.load_div}>
                            <Loader isLoading={isLoading} />
                        </div>
                    </div>
            }
        </div>
    );
};

///////////////////////////////////////////////// EDIT BLOG 
const EditBlogForm = () => {
    const [Blog_Meta_Description, setBlog_Meta_description] = useState('');
    const [Blog_Featured_Image, setBlog_Featured_Image] = useState('');
    const [Blog_Focus_keyword, setBlog_Focus_keyword] = useState('');
    const [Blog_Is_Hidden, setBlog_Is_Hidden] = useState(false);
    const [Blog_Is_News, setBlog_Is_News] = useState(false);
    const [Blog_Meta_Title, setBlog_Meta_Title] = useState('');
    const [Author_Name, setAuthor_Name] = useState('');
    const [Author_Id, setAuthor_Id] = useState('');
    const [Blog_Slug, setBlog_Slug] = useState('');
    const [allAuthors, setAllAuthors] = useState<any[]>([]);
    const [BlogData, setBlogData] = useState<any>([]);
    const [Blog_Title, setBlog_Title] = useState('');
    const [CategoryId, setCategoryId] = useState('');
    const [Blog_Html, setBlog_Html] = useState('');
    const [imageArr, setImageArr] = useState<any>([]);
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const { slug, slug1 } = useParams();
    const searchParams = useSearchParams();
    const pageFromUrl = searchParams.get("page") || "1";
    const [isLoading, setIsLoading] = useState(false)
    const router = useRouter();

    useEffect(() => {
        fetchBlogByID(slug1)
        fetchAuthors()
    }, [])

    const fetchAuthors = async () => {
        const res = await getAllAuthors();
        if (Array.isArray(res)) {
            setAllAuthors(res);
        }
    };

    const fetchBlogByID = async (id: any) => {
        setIsLoading(true)
        const res = await getSingleblogDetail(id)
        if (res) {
            setCategoryId(res.blogCategoryId)
            setBlog_Title(res.blogTitle)
            setBlog_Slug(res.slug || '')
            setAuthor_Name(res.authorname)
            setAuthor_Id(String(res.authorId || res.author_id || res.author?.id || ''))
            setBlog_Html(res.bloghtml)
            setBlog_Is_Hidden(Boolean(res.isHidden))
            setBlog_Is_News(toBooleanFlag(res.is_news))
            setBlog_Meta_description(res.meta_description)
            setBlog_Meta_Title(res.meta_title)
            setBlog_Focus_keyword(res.focus_keyword)
            setBlog_Featured_Image(res.featuredImage)
            setBlogData(res)
            if (res.featuredImage.includes(' #$# ')) {
                const GetImage = res.featuredImage.split(' #$# ').map((item: any) => item.trim());
                setImageArr(GetImage)
            }
            else {
                setImageArr([res.featuredImage])
            }
        }
        setIsLoading(false)
    }

    const handleImageDelete = (index: number) => {
        const updatedImages = imageArr.filter((_: any, i: any) => i !== index);
        const updatedFiles = imageFiles.filter((_, i) => i !== index);
        setImageArr(updatedImages);
        setImageFiles(updatedFiles);
    };

    function uploadImage(event: any) {
        setIsLoading(true)
        const reader = new FileReader()
        reader.readAsDataURL(event.target.files[0])

        reader.onload = (event: any) => {

            const imgElement: any = document.createElement("img");
            imgElement.src = reader.result;

            imgElement.onload = async (e: any) => {

                const canvas = document.createElement("canvas");
                const max_width = 1400;

                const scaleSize = Math.min(max_width / e.target.width, 1);
                canvas.width = Math.round(e.target.width * scaleSize);
                canvas.height = Math.round(e.target.height * scaleSize);

                const ctx: any = canvas.getContext("2d")
                ctx.drawImage(e.target, 0, 0, canvas.width, canvas.height)

                const srcEncoded = ctx.canvas.toDataURL("image/jpeg", 0.82)
                let obj = { file: srcEncoded, folder: 'other' }

                let imgRes: any = await uplaodImageFunc(obj)

                let _imageArr: any = [...imageArr]
                _imageArr.push(imgRes.secure_url)
                setImageArr(_imageArr)
                setIsLoading(false)
                console.log('imgRes', imgRes)
            }

        }
    }

    const CategoryChange = (e: any) => {
        setCategoryId(e.target.value);
    };

    const AuthorChange = (e: any) => {
        setAuthor_Id(e.target.value);
    };

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        if (!Blog_Title || Blog_Title.length < 2) {
            alert("Please add a valid title (min 2 characters)");
            return;
        }
        else if (!Author_Name && Author_Name.length < 2) {
            alert("Please enter a Author Name");
            return;
        }
        else if (!Blog_Html) {
            alert("Please enter a Description");
            return;
        }
        else if (!imageArr || imageArr.length === 0) {
            alert("Please upload at least one image");
            return;
        }

        const userCookie = jsCookie.get("userData_ebike_panel");
        const userData = JSON.parse(userCookie);
        const UserId = userData?.uid;

        const finalBlogData = {
            blogCate1goryId: Number(CategoryId),
            ...BlogData,
            uid: UserId || null
        };
        const obj = {
            authorname: Author_Name,
            authorId: Author_Id ? Number(Author_Id) : null,
            BlogCategoryId: Number(CategoryId),
            blogTitle: Blog_Title,
            slug: Blog_Slug.trim(),
            blogUrl: finalBlogData?.blogUrl,
            bloghtml: Blog_Html,
            blogtext: finalBlogData?.blogtext,
            featuredImage: imageArr.join(' #$# '),
            focus_keyword: Blog_Focus_keyword,
            isHidden: Blog_Is_Hidden,
            is_news: Blog_Is_News,
            meta_description: Blog_Meta_Description,
            meta_title: Blog_Meta_Title,
            uid: UserId
        }
        console.log(obj)
        const res = await UpdateBlogById(slug1, obj)
        if (res && res.info == "blog updated" && res.success) {
            alert('Updated Successfully')
            router.push(`/ebike-panel/dashboard/blog-list?page=${pageFromUrl}`)
        }
        else {
            alert('Something is Wrong!')
        }
    };

    const goBack = () => {
        router.push(`/ebike-panel/dashboard/blog-list?page=${pageFromUrl}`)
    }

    const currentCategoryName = BlogCategory.find((e: any) => Number(e.id) === Number(CategoryId || BlogData.blogCategoryId))?.categoryName || "Select Category";

    return (
        <div className={styles.main_blog_box}>
            {!isLoading ?
                <form onSubmit={handleSubmit} className={styles.main}>
                    <div className={styles.formHeader}>
                        <button type="button" className={styles.a} onClick={goBack} aria-label="Go back">
                            <ArrowBackIosIcon className={styles.icon} />
                        </button>
                        <div className={styles.topText}>
                            <p className={styles.eyebrow}>Content Manager</p>
                            <p className={styles.heading}>Edit Blog</p>
                            <p className={styles.subheading}>Update content, visuals, category, and SEO details from one professional workspace.</p>
                        </div>
                    </div>

                    <div className={styles.contentGrid}>
                        <div className={styles.mainColumn}>
                            <div className={styles.sectionCard}>
                                <div className={styles.sectionHeader}>
                                    <p className={styles.sectionTitle}>Basic Information</p>
                                    <p className={styles.sectionHint}>Keep the title clear, category accurate, and author details consistent.</p>
                                </div>

                                <div className={styles.fieldGroup}>
                                    <label htmlFor="blogTitle" className={styles.label}>Title</label>
                                    <input id="blogTitle" name="blogTitle" value={Blog_Title} onChange={(e) => setBlog_Title(e.target.value)} className={styles.input} />
                                </div>

                                <div className={styles.fieldGroup}>
                                    <label htmlFor="blogSlug" className={styles.label}>Slug</label>
                                    <input id="blogSlug" name="slug" value={Blog_Slug} onChange={(e) => setBlog_Slug(e.target.value)} className={styles.input} placeholder="example-blog-url" />
                                </div>

                                <div className={styles.fieldGroup}>
                                    <label htmlFor="authorname" className={styles.label}>Author Name</label>
                                    <input id="authorname" name="authorname" value={Author_Name} onChange={(e) => setAuthor_Name(e.target.value)} className={styles.input} />
                                </div>

                                <div className={styles.fieldGroup}>
                                    <label htmlFor="authorId" className={styles.label}>Assign Author</label>
                                    <div className={styles.drop_downBox}>
                                        <select name="authorId" id="authorId" className={styles.selected} onChange={AuthorChange} value={Author_Id}>
                                            <option value="">Select Author</option>
                                            {allAuthors.map((author: any) => (
                                                <option key={author?.id} value={author?.id} className={styles.options} style={{ fontSize: '16px' }}>
                                                    {author?.name || author?.slug || `Author #${author?.id}`}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className={styles.fieldGroup}>
                                    <label htmlFor="blogCategory" className={styles.label}>Category</label>
                                    <div className={styles.drop_downBox}>
                                        <select name="blogCategory" id="blogCategory" className={styles.selected} onChange={CategoryChange} value={CategoryId || BlogData.blogCategoryId || ''}>
                                            <option value="" disabled>Select Category</option>
                                            {BlogCategory.map((e: any, index) => (
                                                <option key={index} value={e?.id} className={styles.options} style={{ fontSize: '16px' }}>
                                                    {e?.categoryName}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className={styles.fieldGroup}>
                                    <label className={styles.label} htmlFor="editBlogHidden">Visibility</label>
                                    <label htmlFor="editBlogHidden" style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                                        <input
                                            id="editBlogHidden"
                                            type="checkbox"
                                            checked={Blog_Is_Hidden}
                                            onChange={(e) => setBlog_Is_Hidden(e.target.checked)}
                                        />
                                        <span>Hide this blog from website frontend</span>
                                    </label>
                                </div>

                                <div className={styles.fieldGroup}>
                                    <label className={styles.label} htmlFor="editBlogNews">News Article</label>
                                    <label htmlFor="editBlogNews" style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                                        <input
                                            id="editBlogNews"
                                            name="is_news"
                                            type="checkbox"
                                            checked={Blog_Is_News}
                                            onChange={(e) => setBlog_Is_News(e.target.checked)}
                                        />
                                        <span>Show this blog on the News page and Google News sitemap</span>
                                    </label>
                                </div>
                            </div>

                            <div className={styles.sectionCard}>
                                <div className={styles.sectionHeader}>
                                    <p className={styles.sectionTitle}>Blog Content</p>
                                    <p className={styles.sectionHint}>Use the rich editor to refine article structure and readability.</p>
                                </div>

                                <div className={styles.fieldGroup}>
                                    <label htmlFor="bloghtml" className={styles.label}>Description</label>
                                    <div className={styles.editorWrap}>
                                        <FloaraTextarea
                                            value={Blog_Html}
                                            onChange={(e: any) => setBlog_Html(e)}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className={styles.sideColumn}>
                            <div className={styles.sectionCard}>
                                <div className={styles.sectionHeader}>
                                    <p className={styles.sectionTitle}>Media</p>
                                    <p className={styles.sectionHint}>Manage featured blog visuals and keep the gallery concise.</p>
                                </div>

                                <div className={styles.mediaSummary}>
                                    <div>
                                        <span className={styles.summaryLabel}>Current Category</span>
                                        <strong className={styles.summaryValue}>{currentCategoryName}</strong>
                                    </div>
                                    <div>
                                        <span className={styles.summaryLabel}>Images</span>
                                        <strong className={styles.summaryValue}>{imageArr.length}/4</strong>
                                    </div>
                                </div>

                                {imageArr.length < 4 && (
                                    <div className={styles.imageUploader}>
                                        <input type="file" accept="image/*" multiple onChange={(e) => uploadImage(e)} className={styles.fileInput} />
                                        <p className={styles.uploaderHint}>Upload sharp cover images. The first image usually works best as the lead preview.</p>
                                    </div>
                                )}

                                <label className={styles.label}>Image Preview</label>
                                <div className={styles.imagePreview}>
                                    {imageArr?.map((img: any, index: any) => (
                                        <div key={index} className={styles.imageCard}>
                                            <img src={cloudinaryLoader(img, 400, 'auto')} alt={`Preview ${index}`} style={{ width: "100%", height: "100%" }} />
                                            <button type="button" onClick={() => handleImageDelete(index)} className={styles.removeImage}>×</button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className={styles.sectionCard}>
                                <div className={styles.sectionHeader}>
                                    <p className={styles.sectionTitle}>SEO Settings</p>
                                    <p className={styles.sectionHint}>Polish metadata so the blog is easier to discover and share.</p>
                                </div>

                                <div className={styles.metaGrid}>
                                    <div className={styles.fieldGroup}>
                                        <label htmlFor="meta_title" className={styles.label}>Meta Title</label>
                                        <textarea id="meta_title" name="meta_title" value={Blog_Meta_Title} onChange={(e) => setBlog_Meta_Title(e.target.value)} className={styles.textarea} />
                                    </div>
                                    <div className={styles.fieldGroup}>
                                        <label htmlFor="meta_description" className={styles.label}>Meta Description</label>
                                        <textarea id="meta_description" name="meta_description" value={Blog_Meta_Description} onChange={(e) => setBlog_Meta_description(e.target.value)} className={styles.textarea} />
                                    </div>
                                    <div className={styles.fieldGroup}>
                                        <label htmlFor="focus_keyword" className={styles.label}>Focus Keyword</label>
                                        <textarea id="focus_keyword" name="focus_keyword" value={Blog_Focus_keyword} onChange={(e) => setBlog_Focus_keyword(e.target.value)} className={styles.textarea} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className={styles.actionRow}>
                        <button type="button" className={styles.ghostButton} onClick={goBack}>Cancel</button>
                        <button type="submit" className={styles.button}>Save Changes</button>
                    </div>
                </form>
                :
                <div className={styles.load_main}>
                    <div className={styles.load_div}>
                        <Loader isLoading={isLoading} />
                    </div>
                </div>
            }
        </div>
    );
}

///////////////////////////////////////////////// EDIT PAGES 
const EditPageForm = () => {
    const [PageData, setPageData] = useState<any>({});
    const [NewTitle, setNewTitle] = useState('');
    const [NewName, setNewName] = useState('');
    const [NewMetaTitle, setNewMetaTitle] = useState('');
    const [NewDescription, setNewDescritpion] = useState('');
    const [NewMetaDescription, setNewMetaDescription] = useState('');
    const [NewFocusKeyword, setNewFocusKeyword] = useState('');
    const [NewPosition, setNewPosition] = useState('');
    const { slug, slug1 } = useParams();
    const [isLoading, setIsLoading] = useState(false)


    useEffect(() => {
        fetchPageByID(slug1)
    }, [])

    const fetchPageByID = async (id: any) => {
        setIsLoading(true)
        const res = await getPageById(id)
        if (res && res.success) {
            setNewTitle(res?.page?.title)
            setNewName(res?.page?.name)
            setNewMetaTitle(res?.page?.meta_title)
            setNewDescritpion(res?.page?.html)
            setNewMetaDescription(res?.page?.meta_description)
            setNewFocusKeyword(res?.page?.focus_keyword)
            setNewPosition(res?.page?.displayPosition)
            setPageData(res?.page)
        }
        else {
            alert('Waiting reload page!')
        }
        setIsLoading(false)
    }

    const CategoryChange = (e: any) => {
        setNewPosition(e.target.value);
    };

    const router = useRouter()

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        const invalidChars = /[\/,?#$!+]/;
        if (invalidChars.test(NewTitle)) {
            alert("Please remove special characters.");
            return;
        }
        if (!NewTitle || NewTitle.length < 2) {
            alert("Please add a valid title (min 2 characters)");
            return;
        }
        else if (!NewName && NewName.length < 2) {
            alert("Please enter a Page Name");
            return;
        }
        else if (!NewDescription) {
            alert("Please enter a Description");
            return;
        }
        else if (!NewPosition) {
            alert("Please Select a Position");
            return
        }


        const userCookie = jsCookie.get("userData_ebike_panel");
        const userData = JSON.parse(userCookie);
        const UserId = userData?.uid;

        const obj = {
            title: NewTitle,
            html: NewDescription,
            name: NewName,
            focus_keyword: NewFocusKeyword,
            meta_description: NewMetaDescription,
            meta_title: NewMetaTitle,
            displayPosition: NewPosition,
            uid: UserId,
            images: [],
            text: '',
            url: ''
        }
        const res = await UpdatePageById(slug1, obj)
        if (res && res.message == "updated successfully" && res.success) {
            alert('Updated Successfully')
            router.push('/ebike-panel/dashboard/all-pages')
        }
        else {
            alert('Something is Wrong!')
        }
    };

    const goBack = () => {
        router.push('/ebike-panel/dashboard/all-pages')
    }


    return (
        <div className={styles.main_page_box}>
            {
                !isLoading ?
                    <form onSubmit={handleSubmit} className={styles.main}>
                        <div className={styles.formHeader}>
                            <p className={styles.a} onClick={goBack} ><ArrowBackIosIcon className={styles.icon} /></p>
                            <p className={styles.heading}>Edit Page</p>
                        </div>
                        <label htmlFor="title" className={styles.label}>Page Title</label>
                        <input id="title" name="title" value={NewTitle} onChange={(e) => setNewTitle(e.target.value)} className={styles.input} />

                        <label htmlFor="name" className={styles.label}>Page Name</label>
                        <input id="name" name="name" value={NewName} onChange={(e) => setNewName(e.target.value)} className={styles.input} />

                        <label htmlFor="Description" className={styles.label}>Description</label>
                        <FloaraTextarea
                            value={NewDescription}
                            onChange={(e: any) => setNewDescritpion(e)}
                        />

                        <div className={styles.drop_downBox}>
                            <select name="" id="" className={styles.selected} onChange={CategoryChange}>
                                <option value={PageData?.name || ''} disabled selected hidden>
                                    {
                                        PageData?.displayPosition
                                    }
                                    {/* {Pos.find((e: any) => e.id === BlogData.blogCategoryId)?.categoryName || "Select Category"} */}
                                </option>
                                {
                                    PagePosition.map((e: any, index) => (
                                        <option key={index} value={e?.PositionName} className={styles.options} style={{ fontSize: '16px' }}>
                                            {e?.PositionNameShow}
                                        </option>
                                    ))
                                }
                            </select>
                        </div>

                        <label htmlFor="meta_title" className={styles.label}>Meta Title</label>
                        <textarea id="meta_title" name="meta_title" value={NewMetaTitle} onChange={(e) => setNewMetaTitle(e.target.value)} className={styles.textarea} />
                        <label htmlFor="meta_description" className={styles.label}>Meta Description</label>
                        <textarea id="meta_description" name="meta_description" value={NewMetaDescription} onChange={(e) => setNewMetaDescription(e.target.value)} className={styles.textarea} />
                        <label htmlFor="focus_keyword" className={styles.label}>Focus Keyword</label>
                        <textarea id="focus_keyword" name="focus_keyword" value={NewFocusKeyword} onChange={(e) => setNewFocusKeyword(e.target.value)} className={styles.textarea} />

                        <button type="submit" className={styles.button}>Save Edit</button>
                    </form> :
                    <div className={styles.load_div}>
                        <Loader isLoading={isLoading} />
                    </div>
            }
        </div>
    );
}

///////////////////////////////////////////////// EDIT PAGES 
const EditBrandForm = () => {
    const [BrandData, setBrandData] = useState<any>([]);
    const [NewBrandName, setNewBrandName] = useState('');
    const [NewVideoUrl, setNewVideoUrl] = useState('');
    const [NewMetaTitle, setNewMetaTitle] = useState('');
    const [NewDescription, setNewDescription] = useState('');
    const [NewMetaDescription, setNewMetaDescription] = useState('');
    const [NewFocusKeyword, setNewFocusKeyword] = useState('');
    const [NewLogoUrl, setNewLogoUrl] = useState('');
    const { slug, slug1 } = useParams();
    const searchParams = useSearchParams();
    const [TabNum, setTabNum] = useState("1")
    const [isLoading, setIsLoading] = useState(false)


    useEffect(() => {
        const tab = searchParams.get("page");

        if (tab !== null) {
            setTabNum(tab)
        }

        const brandData = getSessionData("BrandsData")
        AllBrandArray = brandData

        fetchPageByID(slug1)
    }, [searchParams])

    const fetchPageByID = async (id: any) => {
        setIsLoading(true)
        const res = await getBrandFromId(id, AllBrandArray)
        if (res && res) {
            setNewBrandName(res[0].brandName)
            setNewLogoUrl(res[0].logoUrl)
            setNewMetaTitle(res[0].meta_title)
            setNewVideoUrl(res[0].vediourl)
            setNewMetaDescription(res[0].meta_description)
            setNewDescription(res[0].description)
            setNewFocusKeyword(res[0].focus_keyword)
            setBrandData(res?.page)
        }
        else {
            alert('Waiting reload page!')
        }
        setIsLoading(false)
    }

    const router = useRouter()

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        const invalidChars = /[\/,?#$!+]/;
        if (invalidChars.test(NewBrandName)) {
            alert("Please remove special characters.");
            return;
        }
        if (!NewBrandName || NewBrandName.length < 2) {
            alert("Please add a valid Brand Name (min 3 characters)");
            return;
        }
        else if (!NewLogoUrl && NewLogoUrl.length < 2) {
            alert("Please enter a Logo Url");
            return;
        }
        else if (!NewDescription) {
            alert("Please enter a Description");
            return;
        }

        const userCookie = jsCookie.get("userData_ebike_panel");
        const userData = JSON.parse(userCookie);
        const UserId = userData?.uid;

        const obj = {
            brandName: NewBrandName,
            logoUrl: NewLogoUrl,
            focus_keyword: NewFocusKeyword,
            meta_description: NewMetaDescription,
            meta_title: NewMetaTitle,
            vediourl: NewVideoUrl,
            description: NewDescription,
        }
        const res = await UpdateBrandById(slug1, obj)
        if (res && res.info == "brand is updated successfully") {
            alert('Updated Successfully')
            router.push(`/ebike-panel/dashboard/all-bike-brands?page=${TabNum}`)
        }
        else {
            alert('Something is Wrong!')
        }
    };

    const goBack1 = () => {
        router.push(`/ebike-panel/dashboard/all-bike-brands?page=${TabNum}`)
    }

    return (
        <div className={styles.main_brand_box}>
            {
                !isLoading ?
                    <form onSubmit={handleSubmit} className={styles.main}>
                        <div className={styles.formHeader}>
                            <p className={styles.a} onClick={goBack1} ><ArrowBackIosIcon className={styles.icon} /></p>
                            <p className={styles.heading}>Edit Brand</p>
                        </div>

                        <label htmlFor="brandname" className={styles.label}>Brand Name</label>
                        <input id="brandname" name="brandname" value={NewBrandName} onChange={(e) => setNewBrandName(e.target.value)} className={styles.input} />

                        <label htmlFor="Description" className={styles.label}>Description</label>
                        <FloaraTextarea
                            value={NewDescription}
                            onChange={(e: any) => setNewDescription(e)}
                        />

                        <label htmlFor="title" className={styles.label}>Logo Url</label>
                        <input id="title" name="title" value={NewLogoUrl} onChange={(e) => setNewLogoUrl(e.target.value)} className={styles.input} />

                        <label htmlFor="title" className={styles.label}>Video Url</label>
                        <input id="title" name="title" value={NewVideoUrl} onChange={(e) => setNewVideoUrl(e.target.value)} className={styles.input} />

                        <label htmlFor="meta_title" className={styles.label}>Meta Title</label>
                        <textarea id="meta_title" name="meta_title" value={NewMetaTitle} onChange={(e) => setNewMetaTitle(e.target.value)} className={styles.textarea} />
                        <label htmlFor="meta_description" className={styles.label}>Meta Description</label>
                        <textarea id="meta_description" name="meta_description" value={NewMetaDescription} onChange={(e) => setNewMetaDescription(e.target.value)} className={styles.textarea} />
                        <label htmlFor="focus_keyword" className={styles.label}>Focus Keyword</label>
                        <textarea id="focus_keyword" name="focus_keyword" value={NewFocusKeyword} onChange={(e) => setNewFocusKeyword(e.target.value)} className={styles.textarea} />

                        <button type="submit" className={styles.button}>Save Edit</button>
                    </form> :
                    <div className={styles.load_div}>
                        <Loader isLoading={isLoading} />
                    </div>
            }
        </div>
    );
}


///////////////////////////////////////////////////////// EDIT NEW product
const EditProductForm = () => {
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [imageArr, setImageArr] = useState([])
    const [imageFilesProduct, setImageFilesProduct] = useState<File[]>([]);
    const [imageArrProduct, setImageArrProduct] = useState([])
    const [isLoading, setIsLoading] = useState(false);
    const [AllCategoryName, setAllCategoryName] = useState([]);
    const [SubCategoryName, setSubCategoryName] = useState([]);
    const [ProductCompany, setProductCompany] = useState([]);
    const [variants, setVariants] = useState<any>([]);
    const params = useParams()
    const ProductIdParams = params?.slug1

    const [AllFieldIDs, setAllFieldIds] = useState<any>({
        sell: false,
        main_category_id: "",
        sub_category_id: "",
        company_id: "",
        product_size: ""
    })

    const [productData, setproductData] = useState<any>({
        productprice: '',
        product_name: '',
        product_description: '',
        sellprice: '',
        videoUrl: '',
        quantity: ""
    });

    let router = useRouter()
    useEffect(() => {
        fetchAllCategName()
        fetchProductById()
    }, [])

    const fetchProductById = async () => {
        setIsLoading(true)
        const res = await getProduct({ id: ProductIdParams })
        if (res && res?.data && res?.data.length > 0) {
            setproductData({
                productprice: res?.data[0]?.product_price,
                product_name: res?.data[0]?.product_name,
                product_description: res?.data[0]?.product_description,
                sellprice: res?.data[0]?.sell_price,
                videoUrl: res?.data[0]?.videoUrl,
                quantity: res?.data[0]?.quantity
            })
            setAllFieldIds({
                sell: res?.data[0]?.sell,
                main_category_id: res?.data[0]?.main_catagory_id,
                sub_category_id: res?.data[0]?.sub_catagory_id,
                company_id: res?.data[0]?.company_id,
                product_size: res?.data?.product_size
            })
            setImageArr(res?.data[0]?.images)
            setImageArrProduct(res?.data[0]?.size_guide)
            fetchSubCategName(res?.data[0]?.sub_catagory_id)

            setVariants(res?.data[0]?.stocks)
        }
        setIsLoading(false)
    }

    const fetchAllCategName = async () => {
        const rescategory = await getShopMainCategory();
        setAllCategoryName(rescategory)
        const rescompnay = await getProductCompany();
        setProductCompany(rescompnay)
    }

    const fetchSubCategName = async (id: any) => {
        const rescategory = await GetSubCategByMainCateg(id);
        setSubCategoryName(rescategory)
    }

    const handleInputChange = (e: any) => {
        const { name, value } = e.target;
        setproductData((prev: any) => ({ ...prev, [name]: value }));
    };

    const handleImageDelete = (index: number, from: any) => {
        if (from == 'sizeguide') {
            const updatedImages = imageArr.filter((_, i) => i !== index);
            const updatedFiles = imageFiles.filter((_, i) => i !== index);
            setImageArr(updatedImages);
            setImageFiles(updatedFiles);
        }
        else if (from == 'product') {
            const updatedImages = imageArrProduct.filter((_, i) => i !== index);
            const updatedFiles = imageFilesProduct.filter((_, i) => i !== index);
            setImageArrProduct(updatedImages);
            setImageFilesProduct(updatedFiles);
        }
        else {
            alert("not found variety")
        }
    };

    function uploadImage(event: any, from: any) {
        setIsLoading(true)
        const reader = new FileReader()
        reader.readAsDataURL(event.target.files[0])

        reader.onload = (event: any) => {

            const imgElement: any = document.createElement("img");
            imgElement.src = reader.result;

            imgElement.onload = async (e: any) => {

                const canvas = document.createElement("canvas");
                const max_width = 1400;

                const scaleSize = Math.min(max_width / e.target.width, 1);
                canvas.width = Math.round(e.target.width * scaleSize);
                canvas.height = Math.round(e.target.height * scaleSize);

                const ctx: any = canvas.getContext("2d")
                ctx.drawImage(e.target, 0, 0, canvas.width, canvas.height)

                const srcEncoded = ctx.canvas.toDataURL("image/jpeg", 0.82)
                let obj = { file: srcEncoded, folder: 'other' }

                let imgRes: any = await uplaodImageFunc(obj)

                let _imageArr: any = [...imageArr]
                _imageArr.push(imgRes.secure_url)
                let _imageArrProduct: any = [...imageArrProduct]
                _imageArrProduct.push(imgRes.secure_url)

                if (from == "sizeguide") {
                    setImageArr(_imageArr)
                }
                else if (from == "product") {
                    setImageArrProduct(_imageArrProduct)
                }
            }

        }
    }

    const handleproductChange = (e: any, from: any) => {
        const { name, value } = e.target;
        if (from == 'sell') {
            if (value == "true") {
                setAllFieldIds((prev: any) => ({ ...prev, sell: true }));
            }
            else {
                setAllFieldIds((prev: any) => ({ ...prev, sell: false }));
            }
        }
        else if (from == "main") {
            setAllFieldIds((prev: any) => ({ ...prev, main_category_id: value }));
            // fetchSubCategName(e?.target?.value)
        }
        else if (from == "company") {
            setAllFieldIds((prev: any) => ({ ...prev, company_id: value }));
        }
        else if (from == "size") {
            setAllFieldIds((prev: any) => ({ ...prev, product_size: value }));
        }
        else {
            setAllFieldIds((prev: any) => ({ ...prev, sub_category_id: value }));
        }
    };

    const handleSubmit = async (e: any) => {
        e.preventDefault();

        if (!productData.product_name || productData.product_name.length < 2) {
            alert("Please add a valid Name (min 2 characters)");
            return;
        }
        else if (!productData.productprice) {
            alert("Please add a Product Price");
            return;
        }
        else if (!productData.product_description || productData.product_description.length < 10) {
            alert("Please enter a valid product description (min 10 characters)");
            return;
        }
        else if (!productData.sellprice) {
            alert("Please enter a Product Sell Price");
            return;
        }
        else if (Number(productData.sellprice) > Number(productData.productprice)) {
            alert("Sell Price cannot be greater than Product Price");
            return;

        }
        else if (!AllFieldIDs?.main_category_id) {
            alert("Please select a Product Category");
            return;
        }
        else if (!AllFieldIDs?.company_id) {
            alert("Please select a Product Company");
            return;
        }
        else if (!imageArr || imageArr.length === 0) {
            alert("Please select at least one image!");
            return;
        }
        else if (!imageArrProduct || imageArrProduct.length === 0) {
            alert("Please select at least one image!");
            return;
        }
        // else if (variants) {
        //     // if(variants.length > 0){
        //     variants.map((e: any) => {
        //         if (!e.product_size || !e.quantity) {
        //             alert("Please enter size and quantity for all variants");
        //         }
        //         return;
        //     }
        //     )
        //     // }
        // }

        const finalBikeData = {
            ...productData,
            ...AllFieldIDs,
            images: imageArr,
            size_guide: imageArrProduct
        }
        const obj = {
            company_id: finalBikeData?.company_id,
            images: imageArr,
            main_catagory_id: finalBikeData?.main_category_id,
            on_sell: finalBikeData?.sell,
            product_description: finalBikeData?.product_description,
            product_name: finalBikeData?.product_name,
            product_price: finalBikeData?.productprice,
            sell_price: finalBikeData?.sellprice,
            size_guide: imageArrProduct,
            sub_catagory_id: finalBikeData?.sub_category_id,
            video_url: finalBikeData?.videoUrl,
        }

        const res = await UpdateProductDetailById(ProductIdParams, obj);
        if (res && res.success && res.info == "Updated successfully") {
            alert("Product Updated Successfully!")
            router.push('/ebike-panel/dashboard/product-list');
        } else {
            alert('Something went wrong!');
        }
    };

    const goBack = () => {
        router.push('/ebike-panel/dashboard/product-list')
    }

    const handleAddVariant = () => {
        if (variants.length >= 5) {
            alert("Maximum 5 stock boxes allowed!");
            return;
        }
        setVariants([...variants, { product_size: "", quantity: "" }]);
    };

    const handleRemoveVariant = (index: any) => {
        const updated = variants.filter((_: any, i: any) => i !== index);
        setVariants(updated);
    };

    const handleChange = (index: any, field: any, value: any) => {
        const updated = [...variants];
        updated[index][field] = value;
        setVariants(updated);
    };

    return (
        <div className={styles.product_main_box}>
            <form onSubmit={handleSubmit} className={styles.main}>
                <div className={styles.formHeader}>
                    <p className={styles.a} onClick={goBack} ><ArrowBackIosIcon className={styles.icon} /></p>
                    <p className={styles.heading}>Edit Product</p>
                </div>

                <label htmlFor="product_name" className={styles.label}>Product Name</label>
                <input id="product_name" name="product_name" value={productData?.product_name} onChange={handleInputChange} className={styles.input} />

                <label htmlFor="productprice" className={styles.label}>Product Price</label>
                <input id="productprice" name="productprice" value={productData.productprice} onChange={handleInputChange} className={styles.input} />


                <label htmlFor="product_description" className={styles.label}>Product Description</label>
                <input id="product_description" name="product_description" value={productData.product_description} onChange={handleInputChange} className={styles.input} />

                <label htmlFor="sellprice" className={styles.label}>Sell Price</label>
                <input id="sellprice" name="sellprice" value={productData.sellprice} onChange={handleInputChange} className={styles.input} />

                <label htmlFor="videoUrl" className={styles.label}>Video URL</label>
                <input id="videoUrl" name="videoUrl" value={productData.videoUrl} onChange={handleInputChange} className={styles.input} />


                {/* ///////////////////////////////////////////////////////////// SELL DROP DOWN */}
                <label className={styles.label}>Sell</label>
                <div className={styles.drop_downBox}>
                    <select
                        name="sell"
                        className={styles.selected}
                        onChange={(e) => handleproductChange(e, 'sell')}
                        value={AllFieldIDs?.sell ? "true" : "false"}
                    >
                        <option value="true" className={styles.options} style={{ fontSize: '16px' }}>
                            True
                        </option>
                        <option value="false" className={styles.options} style={{ fontSize: '16px' }}>
                            False
                        </option>
                    </select>
                </div>

                {/* ///////////////////////////////////////////////////////////// MAIN CATEGORY DROP DOWN */}
                <label className={styles.label}>Main Category</label>
                <div className={styles.drop_downBox}>
                    <select name="main_category_id" id="" className={styles.selected} onChange={(e) => handleproductChange(e, 'main')}>
                        {
                            AllCategoryName?.map((e: any, index) => (
                                <option key={index} value={e?.id} selected={AllFieldIDs?.main_category_id == e?.id} className={styles.options} style={{ fontSize: '16px' }}>
                                    {e?.name}
                                </option>
                            ))
                        }
                    </select>
                </div>

                {/* ///////////////////////////////////////////////////////////// SUB CATEGORY DROP DOWN */}
                <label className={styles.label}>Sub Category</label>
                {/* {
                    SubCategoryName.length > 0 ? */}
                <div className={styles.drop_downBox}>
                    <select name="sub_category_id" id="" className={styles.selected} onChange={(e) => handleproductChange(e, 'sub')}>
                        {
                            SubCategoryName.map((e: any, index) => (
                                <option key={index} value={e?.id} selected={AllFieldIDs?.sub_category_id == e?.id} className={styles.options} style={{ fontSize: '16px' }}>
                                    {e?.name}
                                </option>
                            ))
                        }
                    </select>
                </div>
                {/* : ""
                } */}

                <label className={styles.label}>Product Company</label>
                <div className={styles.drop_downBox}>
                    <select name="company_id" id="" className={styles.selected} onChange={(e) => handleproductChange(e, 'company')}>
                        <option value="" disabled selected hidden>Select Company</option>
                        {
                            ProductCompany.map((e: any, index) => (
                                <option key={index} value={e?.id} selected={AllFieldIDs?.company_id == e?.id} className={styles.options} style={{ fontSize: '16px' }}>
                                    {e?.name}
                                </option>
                            ))
                        }
                    </select>
                </div>

                {/* ///////////////////////////////////////////////////////////// SIZE GUIDE */}
                <label className={styles.label}>Upload Size Guide Photos (max 5)</label>
                {imageArr.length < 5 ?
                    <input type="file" accept="image/*" multiple onChange={(e) => uploadImage(e, 'sizeguide')} className={styles.fileInput} />
                    : ""}

                <div className={styles.imagePreview}>
                    {imageArr.map((img, index) => (
                        <div key={index}>
                            <img src={img} alt={`Preview ${index}`} style={{ width: '100%', height: "100%" }} />
                            <button type="button" onClick={() => handleImageDelete(index, 'sizeguide')}>×</button>
                        </div>
                    ))}
                </div>

                {/* ///////////////////////////////////////////////////////////// PRODUCT PHOTOS */}
                <label className={styles.label}>Upload Photos (max 5)</label>
                {imageArrProduct.length < 5 ?
                    <input type="file" accept="image/*" multiple onChange={(e) => uploadImage(e, "product")} className={styles.fileInput} />
                    : ""}

                <div className={styles.imagePreview}>
                    {imageArrProduct.map((img, index) => (
                        <div key={index}>
                            <img src={cloudinaryLoader(img, 400, 'auto')} alt={`Preview ${index}`} style={{ width: '100%', height: "100%" }} />
                            <button type="button" onClick={() => handleImageDelete(index, 'product')}>×</button>
                        </div>
                    ))}
                </div>

                {/* ///////////////////////////////////////// QUANTITY AND SIZE BOX  */}
                {/* {variants.map((item: any, index: any) => (
                    <div key={index} className={styles.stock_box}>
                        <div className={styles.quantity_box}>
                            <label className={styles.label}>Quantity</label>
                            <input
                                type="number"
                                value={item.quantity}
                                onChange={(e) => handleChange(index, "quantity", e.target.value)}
                                className={styles.input}
                            />
                        </div>

                        <div className={styles.size}>
                            <label className={styles.label}>Product Size</label>
                            <select
                                value={item.product_size || ''} // Ensure a default value is set
                                //  onChange={(e) => setItem({ ...item, size: Number(e.target.value) })}
                                onChange={(e) => handleChange(index, "product_size", e.target.value)}
                                className={styles.selected}
                            >
                                {
                                    item?.product_size ?
                                        "" : <option value="" disabled selected hidden>Select Size</option>
                                }
                                {product_size.map((e: any, i: any) => (
                                    <option key={i} value={e?.id} selected={item?.product_size ? e?.id == item?.product_size : false} className={styles.options} style={{ fontSize: '16px' }}>
                                        {e?.SizeName}
                                    </option>
                                ))}
                            </select>
                        </div>
                        {variants.length > 1 && (
                            <button className={styles.cross_btn}>
                                <CloseIcon
                                    className={styles.removeIcon}
                                    onClick={() => handleRemoveVariant(index)}
                                />
                            </button>
                        )}
                    </div>
                ))}

                <button type="button" onClick={handleAddVariant} className={styles.button_1}>
                    Add More Size & Quantity
                </button> */}
                <button type="submit" className={styles.button}>Add Product</button>
            </form>
        </div>
    );
}

const EditAuthorForm = () => {
    const { slug1 } = useParams();
    const router = useRouter();
    const searchParams = useSearchParams();
    const pageFromUrl = searchParams.get("page") || "1";
    const [authorData, setAuthorData] = useState<any>(emptyAuthorData);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (slug1) fetchAuthorById(slug1);
    }, [slug1]);

    const fetchAuthorById = async (id: any) => {
        setIsLoading(true);
        const res = await getAuthorById(id);
        if (res && !res.message) {
            setAuthorData({
                ...emptyAuthorData,
                ...res,
                isActive: res.isActive !== false,
            });
        }
        setIsLoading(false);
    };

    const handleInputChange = (e: any) => {
        const { name, value, type, checked } = e.target;
        setAuthorData((prev: any) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = async (e: any) => {
        e.preventDefault();

        if (!authorData.name || authorData.name.trim().length < 2) {
            alert("Please enter a valid author name");
            return;
        }

        const payload = {
            ...authorData,
            name: authorData.name.trim(),
            slug: authorData.slug ? slugifyAuthor(authorData.slug) : slugifyAuthor(authorData.name),
        };

        setIsLoading(true);
        const res = await UpdateAuthorById(slug1, payload);
        setIsLoading(false);

        if (res?.success) {
            alert("Author Updated Successfully");
            router.push(`/ebike-panel/dashboard/author-list?page=${pageFromUrl}`);
        } else {
            alert(res?.error || 'Something is Wrong!');
        }
    };

    const goBack = () => {
        router.push(`/ebike-panel/dashboard/author-list?page=${pageFromUrl}`);
    };

    return (
        <div className={`${styles.main_blog_box} ${styles.authorFormBox}`}>
            {!isLoading ? (
                <form onSubmit={handleSubmit} className={styles.main}>
                    <div className={styles.formHeader}>
                        <button type="button" className={styles.a} onClick={goBack} aria-label="Go back">
                            <ArrowBackIosIcon className={styles.icon} />
                        </button>
                        <div className={styles.topText}>
                            <p className={styles.eyebrow}>Content Manager</p>
                            <p className={styles.heading}>Edit Author</p>
                            <p className={styles.subheading}>Update author profile, contact, social, and SEO details.</p>
                        </div>
                    </div>

                    <DashboardSection title="Basic Information" hint="Keep author identity consistent with blog bylines.">
                        <DashboardField label="Name" htmlFor="name">
                            <input id="name" name="name" value={authorData.name || ''} onChange={handleInputChange} className={styles.input} />
                        </DashboardField>
                        <DashboardField label="Slug" htmlFor="slug">
                            <input id="slug" name="slug" value={authorData.slug || ''} onChange={handleInputChange} className={styles.input} />
                        </DashboardField>
                        <DashboardField label="Designation" htmlFor="designation">
                            <input id="designation" name="designation" value={authorData.designation || ''} onChange={handleInputChange} className={styles.input} />
                        </DashboardField>
                        <DashboardField label="Company" htmlFor="company">
                            <input id="company" name="company" value={authorData.company || ''} onChange={handleInputChange} className={styles.input} />
                        </DashboardField>
                    </DashboardSection>

                    <DashboardSection title="Contact & Social" hint="Add public profile links used around blog content.">
                        <div className={styles.all_inputs}>
                            {[
                                { name: 'email', label: 'Email' },
                                { name: 'phone', label: 'Phone' },
                                { name: 'profileImage', label: 'Profile Image URL' },
                                { name: 'websiteUrl', label: 'Website URL' },
                                { name: 'facebookUrl', label: 'Facebook URL' },
                                { name: 'twitterUrl', label: 'Twitter URL' },
                                { name: 'linkedinUrl', label: 'LinkedIn URL' },
                                { name: 'instagramUrl', label: 'Instagram URL' },
                            ].map(({ name, label }) => (
                                <div key={name}>
                                    <label htmlFor={name} className={styles.label}>{label}</label>
                                    <input id={name} name={name} value={authorData[name] || ''} onChange={handleInputChange} className={styles.input_} />
                                </div>
                            ))}
                        </div>
                    </DashboardSection>

                    <DashboardSection title="Profile Content" hint="Short author biography and metadata.">
                        <DashboardField label="Bio" htmlFor="bio">
                            <textarea id="bio" name="bio" value={authorData.bio || ''} onChange={handleInputChange} className={styles.textarea} />
                        </DashboardField>
                        <DashboardField label="Meta Title" htmlFor="metaTitle">
                            <textarea id="metaTitle" name="metaTitle" value={authorData.metaTitle || ''} onChange={handleInputChange} className={styles.textarea} />
                        </DashboardField>
                        <DashboardField label="Meta Description" htmlFor="metaDescription">
                            <textarea id="metaDescription" name="metaDescription" value={authorData.metaDescription || ''} onChange={handleInputChange} className={styles.textarea} />
                        </DashboardField>
                        <label htmlFor="isActive" style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                            <input id="isActive" name="isActive" type="checkbox" checked={Boolean(authorData.isActive)} onChange={handleInputChange} />
                            <span>Active author</span>
                        </label>
                    </DashboardSection>

                    <div className={styles.actionRow}>
                        <button type="button" className={styles.ghostButton} onClick={goBack}>Cancel</button>
                        <button type="submit" className={styles.button}>Save Author</button>
                    </div>
                </form>
            ) : (
                <div className={styles.load_main}>
                    <div className={styles.load_div}>
                        <Loader isLoading={isLoading} />
                    </div>
                </div>
            )}
        </div>
    );
};

export {
    EditUsedBikeForm,
    EditNewBikeForm,
    EditBlogForm,
    EditPageForm,
    EditBrandForm,
    EditElectricBikeForm,
    EditProductForm,
    EditAuthorForm
};
